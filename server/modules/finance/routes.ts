import { Router } from 'express';
import { loadDB, saveDB } from '../../database.ts';
import { LancamentoFinanceiro } from '../../../src/types.ts';
import { isSupabaseConfigured } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';

// Dinheiro é autoridade do servidor: entrada/saída, valor e baixa de estoque
// são gravados aqui, com o barbeiro vindo do JWT.
export function createFinanceRoutes(): Router {
  const router = Router();

  // 6. FINANCE CRUD
  router.get('/admin/financeiro', requireAdmin, async (req: AuthRequest, res) => {
    try {
      if (isSupabaseConfigured() && req.barbeiroId) {
        // profissional_id=casa filtra só os lançamentos sem barbeiro
        const raw = req.query.profissional_id as string | undefined;
        const filtro = raw === 'casa' ? null : raw;
        const list = await storage.listLancamentos(req.barbeiroId, filtro);
        if (list) return res.json(list);
      }
      const db = loadDB();
      // Return sorted by date decending
      res.json(db.lancamentos_financeiros.sort((a,b) => b.data.localeCompare(a.data)));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao carregar lançamentos.' });
    }
  });

  router.post('/admin/financeiro', requireAdmin, validate(schemas.createLancamento), async (req: AuthRequest, res) => {
    try {
      let { tipo, descricao, valor, categoria, forma_pagamento, data, produto_id, profissional_id } = req.body;
      if (!tipo || !valor || !forma_pagamento || !data) {
        return res.status(400).json({ error: 'Tipo, valor, forma de pagamento e data são obrigatórios.' });
      }

      if (!descricao || !descricao.trim()) {
        descricao = tipo === 'entrada' ? 'entrada' : 'saída';
      }

      if (Number(valor) < 0) {
        return res.status(400).json({ error: 'O valor do lançamento deve ser positivo. O tipo (entrada/saida) ditará a operação.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        const novo = await storage.createLancamento(req.barbeiroId, {
          tipo, descricao, valor: Number(valor), categoria, forma_pagamento, data, produto_id,
          profissional_id
        });
        if (novo) return res.status(201).json(novo);
      }

      const db = loadDB();

      // If product_id is associated (product sales manually entered), deduct stock by 1
      if (tipo === 'entrada' && produto_id) {
        const prod = db.produtos.find(p => p.id === produto_id);
        if (prod && prod.estoque > 0) {
          prod.estoque -= 1;
        }
      }

      const novo: LancamentoFinanceiro = {
        id: `lf-${Date.now()}`,
        barbeiro_id: 'b-1',
        // venda de produto é da casa; senão respeita o barbeiro escolhido
        profissional_id: produto_id ? null : (profissional_id ?? null),
        tipo,
        descricao,
        valor: Number(valor),
        categoria: categoria || 'Serviços',
        forma_pagamento,
        agendamento_id: null,
        produto_id: produto_id || null,
        data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      db.lancamentos_financeiros.push(novo);
      saveDB(db);
      res.status(201).json(novo);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao registrar movimentação financeira.' });
    }
  });

  // Soft-delete/Exclude financial transaction
  router.delete('/admin/financeiro/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const item = await storage.excluirLancamento(req.barbeiroId, id);
        if (item) return res.json({ success: true, message: 'Lançamento marcado como excluído.', item });
      }

      const db = loadDB();
      const index = db.lancamentos_financeiros.findIndex(l => l.id === id);
      if (index === -1) {
        return res.status(404).json({ error: 'Lançamento não encontrado.' });
      }
      db.lancamentos_financeiros[index].excluido = true;
      db.lancamentos_financeiros[index].updated_at = new Date().toISOString();
      saveDB(db);
      res.json({ success: true, message: 'Lançamento marcado como excluído.', item: db.lancamentos_financeiros[index] });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao excluir movimentação.' });
    }
  });

  // Update financial transaction
  router.patch('/admin/financeiro/:id', requireAdmin, validate(schemas.patchLancamento), async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { tipo, descricao, valor, categoria, forma_pagamento, data, profissional_id } = req.body;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const item = await storage.patchLancamento(req.barbeiroId, id, {
          tipo, descricao, valor: valor !== undefined ? Number(valor) : undefined, categoria, forma_pagamento, data,
          profissional_id
        });
        if (item) return res.json(item);
      }

      const db = loadDB();
      const index = db.lancamentos_financeiros.findIndex(l => l.id === id);
      if (index === -1) {
        return res.status(404).json({ error: 'Lançamento não encontrado.' });
      }
      const item = db.lancamentos_financeiros[index];
      if (tipo !== undefined) item.tipo = tipo;
      if (descricao !== undefined) {
        const itemTipo = tipo || item.tipo;
        item.descricao = descricao.trim() || (itemTipo === 'entrada' ? 'entrada' : 'saída');
      }
      if (valor !== undefined) item.valor = Number(valor);
      if (categoria !== undefined) item.categoria = categoria;
      if (forma_pagamento !== undefined) item.forma_pagamento = forma_pagamento;
      if (data !== undefined) item.data = data;
      item.updated_at = new Date().toISOString();

      saveDB(db);
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao atualizar movimentação.' });
    }
  });

  return router;
}
