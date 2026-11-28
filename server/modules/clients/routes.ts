import { Router } from 'express';
import { loadDB, saveDB } from '../../database.ts';
import { isSupabaseConfigured, serviceClient } from '../../shared/supabase.ts';
import { requireAuth, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';
import { criarLoginClienteTelefone, TelefoneJaCadastradoError } from '../../shared/cliente-auth.ts';
import { adminBarbeiroId, resolverBarbeiroIdPublico } from '../../shared/tenant.ts';

// Identidade do cliente é resolvida pelo JWT (attachUser); o e-mail nunca vem
// do corpo da requisição, exceto quando quem chama é admin.
export function createClientsRoutes(): Router {
  const router = Router();

  // 4b. Get Client Profile by Email
  // O e-mail vem do JWT (req.userEmail) — o ?email= da query só é aceito do admin.
  // Grep em src/: hoje nenhuma tela de admin lê esse endpoint (o admin usa
  // /api/admin/clientes), mas a exceção fica pra não travar o painel no futuro.
  router.get('/cliente/perfil', requireAuth, async (req: AuthRequest, res) => {
    try {
      const emailQuery = (req.query.email as string | undefined)?.trim();
      const email = (req.isAdmin && emailQuery) ? emailQuery : req.userEmail;
      if (!email) {
        return res.status(401).json({ error: 'Sessão sem e-mail. Faça login novamente.' });
      }
      const profile = await storage.getClientProfile(
        email,
        req.isAdmin ? adminBarbeiroId(req) : (await resolverBarbeiroIdPublico(req)) ?? undefined
      );
      if (profile) return res.json({ found: true, profile });
      return res.json({ found: false });
    } catch (error) {
      console.error('[GET /api/cliente/perfil]', error);
      res.status(500).json({ error: 'Erro ao buscar perfil do cliente.' });
    }
  });

  // 4c. Create or Update Client Profile
  // Mesma regra do GET: o cliente só edita o PRÓPRIO perfil (e-mail do JWT).
  // Sem isso qualquer um sobrescrevia nome/telefone/observações de outro cliente
  // — inclusive o bloco `subscription` que define quem é VIP.
  router.post('/cliente/perfil', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { email: emailBody, nome, telefone, foto_url, observacoes } = req.body as {
        email?: string; nome?: string; telefone?: string; foto_url?: string; observacoes?: string;
      };
      const email = (req.isAdmin && emailBody) ? emailBody.trim() : req.userEmail;
      if (!email) {
        return res.status(401).json({ error: 'Sessão sem e-mail. Faça login novamente.' });
      }
      const profile = await storage.upsertClientProfile({
        email,
        barbeiroId: req.isAdmin ? adminBarbeiroId(req) : (await resolverBarbeiroIdPublico(req)) ?? undefined,
        nome,
        telefone: telefone ? telefone.replace(/\D/g, '') : undefined,
        foto_url,
        observacoes
      });
      res.json({ success: true, profile });
    } catch (error) {
      console.error('[POST /api/cliente/perfil]', error);
      res.status(500).json({ error: 'Erro ao salvar perfil do cliente.' });
    }
  });

  // --- CADASTRO DE CLIENTE POR TELEFONE ---
  // Rota pública: cria login de cliente com telefone + senha, para quem não tem Google.
  // Limite simples por IP porque é a única rota sem autenticação que cria usuário.
  // Em serverless a memória não é compartilhada entre instâncias, então isso é
  // best-effort — segura script ingênuo, não ataque distribuído.
  const tentativasCadastro = new Map<string, { count: number; resetEm: number }>();
  const LIMITE_CADASTRO_POR_IP = 5;
  const JANELA_CADASTRO_MS = 60 * 60 * 1000;

  router.post('/auth/cadastro-telefone', validate(schemas.clientSignupTelefone), async (req: AuthRequest, res) => {
    try {
      if (!isSupabaseConfigured()) {
        return res.status(501).json({ error: 'Cadastro por telefone exige o Supabase configurado.' });
      }

      const ip = req.ip || 'desconhecido';
      const agora = Date.now();
      const registro = tentativasCadastro.get(ip);
      if (registro && registro.resetEm > agora) {
        if (registro.count >= LIMITE_CADASTRO_POR_IP) {
          return res.status(429).json({ error: 'Muitas tentativas. Tente de novo mais tarde.' });
        }
        registro.count += 1;
      } else {
        tentativasCadastro.set(ip, { count: 1, resetEm: agora + JANELA_CADASTRO_MS });
      }

      const { nome, telefone, senha } = req.body as { nome: string; telefone: string; senha: string };
      const criado = await criarLoginClienteTelefone({ nome, telefone, senha });
      return res.status(201).json({ ok: true, email: criado.email });
    } catch (err: any) {
      if (err instanceof TelefoneJaCadastradoError) {
        return res.status(409).json({ error: err.message, code: 'telefone_ja_cadastrado' });
      }
      console.error('[POST /api/auth/cadastro-telefone]', err);
      return res.status(500).json({ error: 'Erro ao criar cadastro.' });
    }
  });

  // --- ADMIN AUTH ROUTE ---
  // O admin se autentica via Google OAuth no front (Supabase Auth).
  // Este endpoint valida o JWT e devolve os dados do barbeiro.
  // Se Supabase não estiver configurado (modo dev), aceita qualquer e-mail
  // e devolve o barbeiro de seed — preserva o fluxo de preview do AI Studio.
  router.post('/auth/login', async (req: AuthRequest, res) => {
    try {
      const { email } = req.body as { email?: string };
      if (!email) {
        return res.status(400).json({ error: 'Email é obrigatório.' });
      }

      // MORPH-010: em produção (Supabase configurado) exige JWT válido — o front
      // já manda o token e attachUser validou. Em dev (sem Supabase) mantém o
      // fluxo de preview do AI Studio.
      if (isSupabaseConfigured() && !req.userId) {
        return res.status(401).json({ error: 'Autenticação necessária.' });
      }

      // Em produção, o front já mandou o JWT no header Authorization e
      // attachUser preencheu req.userId. Buscamos o barbeiro no Supabase.
      // Só caímos no db.json (seed) quando o Supabase não está configurado
      // (dev/preview) — nunca em serverless, onde o FS é read-only.
      let barber: any = null;
      if (isSupabaseConfigured()) {
        const client = serviceClient();
        const barbeiroId = await resolverBarbeiroIdPublico(req);
        if (client && barbeiroId) {
          const { data } = await client
            .from('barbeiros')
            .select('id, nome, email, avatar_url, nome_barbearia')
            .eq('id', barbeiroId)
            .eq('ativo', true)
            .single();
          barber = data;
          if (barber) {
            await client
              .from('barbeiros')
              .update({ ultimo_acesso_em: new Date().toISOString() })
              .eq('id', barber.id);
          }
        }
      }
      if (!barber) {
        const db = loadDB();
        barber = db.barbeiros[0];
        barber.ultimo_acesso_em = new Date().toISOString();
        saveDB(db);
      }

      return res.json({
        barbeiro: {
          id: barber.id,
          nome: barber.nome,
          email: barber.email,
          avatar_url: barber.avatar_url,
          nome_barbearia: barber.nome_barbearia
        },
        supabase_configured: isSupabaseConfigured()
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro na autenticação.' });
    }
  });

  return router;
}
