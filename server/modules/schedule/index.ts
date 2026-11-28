import { Router } from 'express';
import { loadDB, saveDB } from '../../database.ts';
import { Bloqueio } from '../../../src/types.ts';
import { isSupabaseConfigured } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';

// Expediente, intervalo padrão e bloqueios: definem a disponibilidade que
// bookings consulta. Toda escrita exige admin da barbearia.
export function createScheduleRouter(): Router {
  const router = Router();

  // 7. EXPEDIENTE & BLOCKS GET/POST
  router.get('/admin/configuracoes', requireAdmin, async (req: AuthRequest, res) => {
    try {
      if (isSupabaseConfigured() && req.barbeiroId) {
        const config = await storage.listConfiguracoes(req.barbeiroId);
        return res.json(config);
      }
      const db = loadDB();
      res.json({
        expedientes: db.expedientes.sort((a,b) => a.dia_semana - b.dia_semana),
        bloqueios: db.bloqueios.sort((a,b) => a.data.localeCompare(b.data))
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao carregar configurações.' });
    }
  });

  // Apply default shift hours & lunch interval to weekdays
  router.post('/admin/expedientes/intervalo-padrao', requireAdmin, validate(schemas.patchIntervaloPadrao), async (req: AuthRequest, res) => {
    try {
      const { hora_inicio, hora_fim, intervalo_inicio, intervalo_fim } = req.body;
      const profissionalId = (req.query.profissional_id || req.body.profissional_id) as string | undefined;

      if (isSupabaseConfigured() && req.barbeiroId) {
        await storage.applyDefaultInterval(
          req.barbeiroId,
          intervalo_inicio !== undefined ? (intervalo_inicio || null) : undefined,
          intervalo_fim !== undefined ? (intervalo_fim || null) : undefined,
          profissionalId,
          hora_inicio,
          hora_fim
        );
        return res.json({ success: true, message: 'Horários da escala atualizados com sucesso.' });
      }

      const db = loadDB();
      db.expedientes.forEach(ex => {
        if (!profissionalId || ex.profissional_id === profissionalId) {
          if (hora_inicio) ex.hora_inicio = hora_inicio;
          if (hora_fim) ex.hora_fim = hora_fim;
          if (intervalo_inicio !== undefined) ex.intervalo_inicio = intervalo_inicio || null;
          if (intervalo_fim !== undefined) ex.intervalo_fim = intervalo_fim || null;
          ex.updated_at = new Date().toISOString();
        }
      });

      saveDB(db);
      res.json({ success: true, message: 'Horários da escala atualizados com sucesso.' });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao cadastrar os horários do expediente.' });
    }
  });

  // Edit expediente day
  router.patch('/admin/expedientes/:id', requireAdmin, validate(schemas.patchExpediente), async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, ativo } = req.body;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const updated = await storage.updateExpediente(id, req.barbeiroId, {
          ...(hora_inicio !== undefined && { hora_inicio }),
          ...(hora_fim !== undefined && { hora_fim }),
          ...(intervalo_inicio !== undefined && { intervalo_inicio }),
          ...(intervalo_fim !== undefined && { intervalo_fim }),
          ...(ativo !== undefined && { ativo: Boolean(ativo) })
        });
        if (!updated) return res.status(404).json({ error: 'Configuração de expediente não encontrada.' });
        return res.json(updated);
      }

      const db = loadDB();
      const item = db.expedientes.find(ex => ex.id === id);
      if (!item) return res.status(404).json({ error: 'Configuração de expediente não encontrada.' });

      if (hora_inicio !== undefined) item.hora_inicio = hora_inicio;
      if (hora_fim !== undefined) item.hora_fim = hora_fim;
      if (intervalo_inicio !== undefined) item.intervalo_inicio = intervalo_inicio;
      if (intervalo_fim !== undefined) item.intervalo_fim = intervalo_fim;
      if (ativo !== undefined) item.ativo = Boolean(ativo);
      item.updated_at = new Date().toISOString();

      saveDB(db);
      res.json(item);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao atualizar horário de expediente.' });
    }
  });

  // Add block
  router.post('/admin/bloqueios', requireAdmin, validate(schemas.createBloqueio), async (req: AuthRequest, res) => {
    try {
      const { data, hora_inicio, hora_fim, motivo, profissional_id } = req.body;
      if (!data || !motivo) {
        return res.status(400).json({ error: 'Data e motivo do bloqueio são obrigatórios.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        const novo = await storage.createBloqueio(req.barbeiroId, {
          data, hora_inicio: hora_inicio || null, hora_fim: hora_fim || null, motivo,
          profissional_id: profissional_id ?? null
        });
        return res.status(201).json(novo);
      }

      const db = loadDB();
      const novo: Bloqueio = {
        id: `bl-${Date.now()}`,
        barbeiro_id: 'b-1',
        profissional_id: profissional_id ?? null,
        data,
        hora_inicio: hora_inicio || null,
        hora_fim: hora_fim || null,
        motivo,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      db.bloqueios.push(novo);
      saveDB(db);
      res.status(201).json(novo);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao criar bloqueio.' });
    }
  });

  // Delete block
  router.delete('/admin/bloqueios/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const ok = await storage.deleteBloqueio(id, req.barbeiroId);
        if (!ok) return res.status(404).json({ error: 'Bloqueio não encontrado.' });
        return res.json({ success: true, message: 'Bloqueio removido com sucesso.' });
      }

      const db = loadDB();
      const originalLength = db.bloqueios.length;
      db.bloqueios = db.bloqueios.filter(b => b.id !== id);

      if (db.bloqueios.length === originalLength) {
        return res.status(404).json({ error: 'Bloqueio não encontrado.' });
      }

      saveDB(db);
      res.json({ success: true, message: 'Bloqueio removido com sucesso.' });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao remover bloqueio.' });
    }
  });

  return router;
}
