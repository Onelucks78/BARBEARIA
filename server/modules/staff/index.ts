import { Router } from 'express';
import { randomUUID } from 'crypto';
import { isSupabaseConfigured, serviceClient } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';

// Equipe (profissionais) e upload de imagem do painel. Não existe DELETE de
// profissional: agendamentos.profissional_id é NOT NULL e desativar preserva
// o histórico financeiro.
export function createStaffRouter(): Router {
  const router = Router();

  // Upload de imagem decorativa (serviços/produtos) para o Supabase Storage (bucket "imagens")
  router.post('/admin/upload-imagem', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { dataUrl, pasta } = req.body;
      const match = typeof dataUrl === 'string' ? dataUrl.match(/^data:(image\/(jpeg|png|webp));base64,(.+)$/) : null;
      if (!match) {
        return res.status(400).json({ error: 'Imagem inválida. Envie um arquivo JPEG, PNG ou WebP.' });
      }

      // MORPH-007: limite de tamanho ANTES de qualquer ramificação (Supabase OU
      // fallback offline). Sem isto, um dataUrl gigante vira imagem_url persistida
      // no fallback — o cap do body (10mb) não basta.
      const buffer = Buffer.from(match[3], 'base64');
      if (buffer.byteLength > 5 * 1024 * 1024) {
        return res.status(413).json({ error: 'Imagem muito grande. Máximo de 5 MB.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        const client = serviceClient();
        if (client) {
          try {
            const mime = match[1];
            const ext = mime === 'image/jpeg' ? 'jpg' : mime.split('/')[1];
            const pastasPermitidas = ['servicos', 'produtos', 'profissionais'];
            const folder = pastasPermitidas.includes(pasta) ? pasta : 'servicos';
            const filePath = `${folder}/${req.barbeiroId}/${randomUUID()}.${ext}`;

            const { error: uploadError } = await client.storage
              .from('imagens')
              .upload(filePath, buffer, { contentType: mime, upsert: true });

            if (!uploadError) {
              const { data } = client.storage.from('imagens').getPublicUrl(filePath);
              return res.json({ url: data.publicUrl });
            }
            console.warn('[Storage] Upload no Supabase falhou, usando dataUrl fallback:', uploadError.message);
          } catch (storageErr: any) {
            console.warn('[Storage] Exceção no upload Supabase, usando dataUrl fallback:', storageErr.message);
          }
        }
      }

      // Fallback gracioso (funciona sempre sem depender do bucket do Supabase):
      return res.json({ url: dataUrl });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao processar imagem.' });
    }
  });

  // 6b. EQUIPE (profissionais) CRUD
  // Não existe DELETE de propósito: agendamentos.profissional_id é NOT NULL e
  // apagar quebraria o histórico financeiro. Desativar (ativo=false) esconde
  // dos novos agendamentos e preserva tudo que já passou.
  router.get('/admin/profissionais', requireAdmin, async (req: AuthRequest, res) => {
    try {
      if (!req.barbeiroId) return res.status(401).json({ error: 'Não autenticado.' });
      const list = await storage.listProfissionais(req.barbeiroId);
      res.json(list);
    } catch (error) {
      console.error('[GET /api/admin/profissionais]', error);
      res.status(500).json({ error: 'Erro ao carregar a equipe.' });
    }
  });

  router.post('/admin/profissionais', requireAdmin, validate(schemas.createProfissional), async (req: AuthRequest, res) => {
    try {
      if (!req.barbeiroId) return res.status(401).json({ error: 'Não autenticado.' });
      const { nome, telefone, bio, avatar_url } = req.body;
      const novo = await storage.createProfissional(req.barbeiroId, { nome, telefone, bio, avatar_url });
      res.status(201).json(novo);
    } catch (error: any) {
      console.error('[POST /api/admin/profissionais]', error);
      res.status(error?.status || 500).json({ error: error?.message || 'Erro ao criar barbeiro.' });
    }
  });

  router.patch('/admin/profissionais/:id', requireAdmin, validate(schemas.patchProfissional), async (req: AuthRequest, res) => {
    try {
      if (!req.barbeiroId) return res.status(401).json({ error: 'Não autenticado.' });
      const atualizado = await storage.updateProfissional(req.params.id, req.barbeiroId, req.body);
      if (!atualizado) return res.status(404).json({ error: 'Barbeiro não encontrado.' });
      res.json(atualizado);
    } catch (error: any) {
      console.error('[PATCH /api/admin/profissionais/:id]', error);
      res.status(error?.status || 500).json({ error: error?.message || 'Erro ao atualizar barbeiro.' });
    }
  });

  return router;
}
