import { Router } from 'express';
import { loadDB, saveDB } from '../../database.ts';
import { isSupabaseConfigured, serviceClient } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';
import { sanitizarObservacoesCliente } from '../../repositories/clients.ts';
import { criarLoginClienteTelefone, redefinirSenhaCliente, TelefoneJaCadastradoError } from '../../shared/cliente-auth.ts';
import * as stripe from '../../shared/stripe-client.ts';
import { Cliente } from '../../../src/types.ts';

export function createClientsAdminRoutes(): Router {
  const PORT = Number(process.env.PORT) || 3000;
  const router = Router();

  // 5. CLIENTS CRUD (Manual insert and details observations)
  router.get('/admin/clientes', requireAdmin, async (req: AuthRequest, res) => {
    try {
      if (isSupabaseConfigured() && req.barbeiroId) {
        const list = await storage.listClientesAdmin(req.barbeiroId);
        return res.json(list);
      }
      const db = loadDB();
      res.json(db.clientes.filter(c => c.ativo));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao listar clientes.' });
    }
  });

  router.post('/admin/clientes', requireAdmin, validate(schemas.createClient), async (req: AuthRequest, res) => {
    try {
      const { nome, telefone, email, data_nascimento, observacoes, senha } = req.body;
      if (!nome || !telefone) {
        return res.status(400).json({ error: 'Nome e telefone são obrigatórios.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        // Com senha: cria o login por telefone e a ficha de uma vez. O e-mail digitado
        // no formulário é IGNORADO de propósito — o login e o Stripe têm que usar o
        // e-mail sintético derivado do telefone, senão o cliente paga e nunca vira VIP
        // (o webhook procura a ficha por clientes.email).
        if (senha) {
          const criado = await criarLoginClienteTelefone({
            nome, telefone, senha, barbeiroId: req.barbeiroId
          });
          const extras: any = {};
          if (data_nascimento) extras.data_nascimento = data_nascimento;
          if (observacoes) extras.observacoes = observacoes;
          const atualizado = Object.keys(extras).length
            ? await storage.updateCliente(criado.clienteId, req.barbeiroId, extras)
            : null;
          const ficha = atualizado
            ?? (await storage.listClientesAdmin(req.barbeiroId)).find(c => c.id === criado.clienteId);
          return res.status(201).json(ficha ?? { id: criado.clienteId, nome, telefone, email: criado.email });
        }

        const novo = await storage.createCliente(req.barbeiroId, { nome, telefone, email, data_nascimento: data_nascimento || null, observacoes });
        return res.status(201).json(novo);
      }

      const db = loadDB();
      const novo: Cliente = {
        id: `c-${Date.now()}`,
        barbeiro_id: 'b-1',
        nome, telefone,
        email: email || '',
        data_nascimento: data_nascimento || null,
        // Cliente novo não tem assinatura: `subscription` não vem do input.
        observacoes: sanitizarObservacoesCliente(observacoes, undefined),
        ativo: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.clientes.push(novo);
      saveDB(db);
      res.status(201).json(novo);
    } catch (error: any) {
      if (error instanceof TelefoneJaCadastradoError) {
        return res.status(409).json({ error: 'Já existe cliente com esse telefone e login no app.' });
      }
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao criar cliente.' });
    }
  });

  router.patch('/admin/clientes/:id', requireAdmin, validate(schemas.patchClient), async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { nome, telefone, email, data_nascimento, observacoes, ativo } = req.body;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const updated = await storage.updateCliente(id, req.barbeiroId, {
          ...(nome !== undefined && { nome }),
          ...(telefone !== undefined && { telefone }),
          ...(email !== undefined && { email }),
          ...(data_nascimento !== undefined && { data_nascimento: data_nascimento || null }),
          ...(observacoes !== undefined && { observacoes }),
          ...(ativo !== undefined && { ativo: Boolean(ativo) })
        });
        if (!updated) return res.status(404).json({ error: 'Cliente não encontrado.' });
        return res.json(updated);
      }

      const db = loadDB();
      const item = db.clientes.find(c => c.id === id);
      if (!item) return res.status(404).json({ error: 'Cliente não encontrado.' });
      if (nome !== undefined) item.nome = nome;
      if (telefone !== undefined) item.telefone = telefone;
      if (email !== undefined) item.email = email;
      if (data_nascimento !== undefined) item.data_nascimento = data_nascimento;
      if (observacoes !== undefined) item.observacoes = sanitizarObservacoesCliente(observacoes, item.observacoes);
      if (ativo !== undefined) item.ativo = Boolean(ativo);
      item.updated_at = new Date().toISOString();
      saveDB(db);
      res.json(item);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao atualizar cliente.' });
    }
  });

  // Cliente com login por telefone não tem caixa de e-mail para receber link de
  // recuperação (AuthModal.tsx:77 só serve para quem entrou com e-mail real).
  // Sem esta rota, quem esquece a senha fica trancado para fora permanentemente.
  router.post('/admin/clientes/:id/redefinir-senha', requireAdmin, validate(schemas.redefinirSenhaCliente), async (req: AuthRequest, res) => {
    try {
      const client = serviceClient();
      if (!client) return res.status(501).json({ error: 'Supabase não configurado.' });

      const { data: cliente } = await client
        .from('clientes')
        .select('id, auth_user_id')
        .eq('id', req.params.id)
        .eq('barbeiro_id', req.barbeiroId!)
        .maybeSingle();

      if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado.' });
      if (!cliente.auth_user_id) {
        return res.status(400).json({ error: 'Esse cliente ainda não tem login no app. Cadastre uma senha para ele.' });
      }

      await redefinirSenhaCliente(cliente.auth_user_id as string, (req.body as any).senha);
      res.json({ ok: true });
    } catch (err: any) {
      console.error('[POST /api/admin/clientes/:id/redefinir-senha]', err);
      res.status(500).json({ error: 'Erro ao redefinir a senha.' });
    }
  });

  // Link de checkout para o barbeiro mandar no WhatsApp ou abrir no tablet.
  // Reusa createCheckoutSession sem alteração: ela já cria/reaproveita o customer
  // e já barra assinatura duplicada.
  router.post('/admin/clientes/:id/link-pagamento', requireAdmin, validate(schemas.linkPagamento), async (req: AuthRequest, res) => {
    try {
      const client = serviceClient();
      if (!client) return res.status(501).json({ error: 'Supabase não configurado.' });

      const { data: cliente } = await client
        .from('clientes')
        .select('id, nome, email, auth_user_id')
        .eq('id', req.params.id)
        .eq('barbeiro_id', req.barbeiroId!)
        .maybeSingle();

      if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado.' });
      if (!cliente.email) {
        return res.status(400).json({ error: 'Cliente sem login no app. Cadastre uma senha para ele antes de cobrar o plano.' });
      }

      const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
      const result = await stripe.createCheckoutSession({
        planId: (req.body as any).planId,
        clienteEmail: cliente.email as string,
        clienteNome: cliente.nome as string,
        clienteId: (cliente.auth_user_id as string) || undefined,
        successUrl: `${appUrl}/planos/sucesso?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${appUrl}/planos`
      });

      if (result.code === 'already_subscribed') {
        return res.status(409).json({ error: result.error || 'Esse cliente já tem plano ativo.', code: 'already_subscribed' });
      }
      if (result.error) return res.status(400).json({ error: result.error });

      res.json({ url: result.url });
    } catch (err: any) {
      console.error('[POST /api/admin/clientes/:id/link-pagamento]', err);
      res.status(500).json({ error: 'Erro ao gerar o link de pagamento.' });
    }
  });

  router.delete('/admin/clientes/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const ok = await storage.deleteCliente(id, req.barbeiroId);
        if (!ok) return res.status(404).json({ error: 'Cliente não encontrado.' });
        return res.json({ success: true, message: 'Cliente arquivado com sucesso.' });
      }

      const db = loadDB();
      const index = db.clientes.findIndex(c => c.id === id);
      if (index === -1) return res.status(404).json({ error: 'Cliente não encontrado.' });
      db.clientes.splice(index, 1);
      saveDB(db);
      res.json({ success: true, message: 'Cliente deletado com sucesso.' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao deletar cliente.' });
    }
  });

  return router;
}
