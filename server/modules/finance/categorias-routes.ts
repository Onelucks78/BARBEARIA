import { Router } from 'express';
import { loadDB, saveDB } from '../../database.ts';
import { isSupabaseConfigured } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';

export function createCategoriasFinanceirasRoutes(): Router {
  const router = Router();

  // --- FINANCIAL CATEGORIES CRUD ---
  // Get all categories
  router.get('/admin/categorias-financeiras', requireAdmin, async (req: AuthRequest, res) => {
    try {
      if (isSupabaseConfigured() && req.barbeiroId) {
        const list = await storage.listCategoriasFinanceiras(req.barbeiroId);
        return res.json(list);
      }
      const db = loadDB();
      res.json(db.categorias_financeiras || []);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao buscar categorias financeiras.' });
    }
  });

  // Create a category
  router.post('/admin/categorias-financeiras', requireAdmin, validate(schemas.createCategoria), async (req: AuthRequest, res) => {
    try {
      const { nome, tipo } = req.body;
      if (!nome || !tipo) {
        return res.status(400).json({ error: 'Nome e tipo são obrigatórios.' });
      }
      if (tipo !== 'entrada' && tipo !== 'saida') {
        return res.status(400).json({ error: 'Tipo inválido. Deve ser entrada ou saida.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        try {
          const nova = await storage.createCategoriaFinanceira(req.barbeiroId, nome, tipo);
          return res.status(201).json(nova);
        } catch (err: any) {
          if (err?.code === '23505') {
            return res.status(400).json({ error: 'Já existe uma categoria com este nome para este tipo.' });
          }
          throw err;
        }
      }

      const db = loadDB();
      // Avoid duplicate names for same type
      const exists = db.categorias_financeiras.some(c =>
        c.nome.toLowerCase() === nome.toLowerCase() && c.tipo === tipo
      );
      if (exists) {
        return res.status(400).json({ error: 'Já existe uma categoria com este nome para este tipo.' });
      }

      const nova = {
        id: `cat-${Date.now()}`,
        nome,
        tipo,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      db.categorias_financeiras.push(nova);
      saveDB(db);
      res.status(201).json(nova);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao criar categoria financeira.' });
    }
  });

  // Edit a category
  router.patch('/admin/categorias-financeiras/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { nome, tipo } = req.body;

      if (tipo !== undefined && tipo !== 'entrada' && tipo !== 'saida') {
        return res.status(400).json({ error: 'Tipo inválido. Deve ser entrada ou saida.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        try {
          const updated = await storage.updateCategoriaFinanceira(id, req.barbeiroId, {
            ...(nome !== undefined && { nome }),
            ...(tipo !== undefined && { tipo })
          });
          if (!updated) return res.status(404).json({ error: 'Categoria não encontrada.' });
          return res.json(updated);
        } catch (err: any) {
          if (err?.code === '23505') {
            return res.status(400).json({ error: 'Já existe uma categoria com este nome.' });
          }
          throw err;
        }
      }

      const db = loadDB();
      const index = db.categorias_financeiras.findIndex(c => c.id === id);
      if (index === -1) {
        return res.status(404).json({ error: 'Categoria não encontrada.' });
      }

      const item = db.categorias_financeiras[index];
      if (nome !== undefined) {
        // Check for duplicates
        const exists = db.categorias_financeiras.some(c =>
          c.id !== id && c.nome.toLowerCase() === nome.toLowerCase() && c.tipo === (tipo || item.tipo)
        );
        if (exists) {
          return res.status(400).json({ error: 'Já existe uma categoria com este nome.' });
        }
        item.nome = nome;
      }
      if (tipo !== undefined) {
        item.tipo = tipo;
      }
      item.updated_at = new Date().toISOString();

      saveDB(db);
      res.json(item);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao editar categoria financeira.' });
    }
  });

  // Delete a category
  router.delete('/admin/categorias-financeiras/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const ok = await storage.deleteCategoriaFinanceira(id, req.barbeiroId);
        if (!ok) return res.status(404).json({ error: 'Categoria não encontrada.' });
        return res.json({ success: true, message: 'Categoria financeira excluída.' });
      }

      const db = loadDB();
      const index = db.categorias_financeiras.findIndex(c => c.id === id);
      if (index === -1) {
        return res.status(404).json({ error: 'Categoria não encontrada.' });
      }

      db.categorias_financeiras.splice(index, 1);
      saveDB(db);
      res.json({ success: true, message: 'Categoria financeira excluída.' });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error?.message || 'Erro ao excluir categoria financeira.' });
    }
  });

  return router;
}
