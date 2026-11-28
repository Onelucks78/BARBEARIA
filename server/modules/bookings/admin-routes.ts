import { Router } from 'express';
import { loadDB, saveDB } from '../../database.ts';
import { isSupabaseConfigured, serviceClient } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import { adminBarbeiroId } from '../../shared/tenant.ts';
import { ajustarReceitaAgendamentoJson } from '../../repositories/bookings.ts';
import * as storage from '../../storage.ts';

export function createBookingsAdminRoutes(): Router {
  const router = Router();

  // 2. Agenda List with Status Controls
  router.get('/admin/agendamentos', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const barbeiroId = adminBarbeiroId(req);
      if (isSupabaseConfigured()) {
        const profissionalId = req.query.profissional_id as string | undefined;
        const list = await storage.listAgendamentosAdmin(barbeiroId, profissionalId);
        return res.json(list);
      }
      const db = loadDB();
      const list = [...db.agendamentos].sort((a,b) => a.inicio_em.localeCompare(b.inicio_em));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao carregar agendamentos.' });
    }
  });

  // Patch booking (especially changing status e.g., concluido/confirmado/cancelado/faltou, linking client)
  router.patch('/admin/agendamentos/:id', requireAdmin, validate(schemas.patchBooking), async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const patch = req.body;
      const barbeiroId = adminBarbeiroId(req);

      // Caminho Supabase: concluir/sair de concluído ajusta a receita do serviço
      if (isSupabaseConfigured()) {
        // id pode ser o código "#000001" — busca o uuid real DESTA barbearia
        let uuid = id;
        if (id.startsWith('#')) {
          const svc = serviceClient();
          const { data: row } = await svc!.from('agendamentos').select('id')
            .eq('codigo', id).eq('barbeiro_id', barbeiroId).single();
          if (!row) return res.status(404).json({ error: 'Agendamento não encontrado.' });
          uuid = row.id;
        }
        const updated = await storage.updateBookingStatus(uuid, patch, barbeiroId);
        if (!updated) return res.status(404).json({ error: 'Agendamento não encontrado.' });
        return res.json(updated);
      }

      // Caminho dev: db.json (arquivo single-tenant; o barbeiro_id do JWT é o do
      // Supabase e não corresponde ao seed 'b-1', por isso não filtra aqui)
      const db = loadDB();
      const idx = db.agendamentos.findIndex(a => a.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Agendamento não encontrado.' });
      const original = db.agendamentos[idx];
      const previousStatus = original.status;

      if (patch.status) original.status = patch.status;
      if (patch.cliente_id !== undefined) original.cliente_id = patch.cliente_id;
      if (patch.nome_cliente !== undefined) original.nome_cliente = patch.nome_cliente;
      if (patch.observacao !== undefined) original.observacao = patch.observacao;
      original.updated_at = new Date().toISOString();

      // Mesma regra do caminho Supabase: concluir lança, sair de concluído estorna.
      ajustarReceitaAgendamentoJson(db, original, previousStatus);

      saveDB(db);
      res.json(original);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao atualizar agendamento.' });
    }
  });

  router.delete('/admin/agendamentos/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const barbeiroId = adminBarbeiroId(req);

      if (isSupabaseConfigured()) {
        let uuid = id;
        if (id.startsWith('#')) {
          const svc = serviceClient();
          const { data: row } = await svc!.from('agendamentos').select('id')
            .eq('codigo', id).eq('barbeiro_id', barbeiroId).single();
          if (!row) return res.status(404).json({ error: 'Agendamento não encontrado.' });
          uuid = row.id;
        }
        await storage.deleteAgendamento(uuid, barbeiroId);
        return res.json({ ok: true });
      }

      const db = loadDB();
      const idx = db.agendamentos.findIndex(a => a.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Agendamento não encontrado.' });
      db.agendamentos.splice(idx, 1);
      saveDB(db);
      return res.json({ ok: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao excluir agendamento.' });
    }
  });

  return router;
}
