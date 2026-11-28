import { Router } from 'express';
import { loadDB, saveDB } from '../../database.ts';
import { isSupabaseConfigured } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';
import { Servico, Produto } from '../../../src/types.ts';

// CRUD do catálogo no painel. "Excluir" é desativar (ativo=false): o histórico
// de agendamentos e lançamentos referencia esses registros.
export function createCatalogAdminRoutes(): Router {
  const router = Router();

  // 3. SERVICES CRUD (Prevent actual deleting, just flip active flag / deativar)

  router.get('/admin/servicos', requireAdmin, async (req: AuthRequest, res) => {
    try {
      if (isSupabaseConfigured() && req.barbeiroId) {
        const list = await storage.listAllServicosAdmin(req.barbeiroId);
        return res.json(list);
      }
      const db = loadDB();
      res.json(db.servicos.sort((a,b) => a.ordem - b.ordem));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao listar serviços.' });
    }
  });

  router.post('/admin/servicos', requireAdmin, validate(schemas.createService), async (req: AuthRequest, res) => {
    try {
      const { nome, descricao, preco, duracao_minutos, imagem_url } = req.body;
      if (!nome || !preco || !duracao_minutos) {
        return res.status(400).json({ error: 'Nome, preço e duração são obrigatórios.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        const novo = await storage.createServico(req.barbeiroId, { nome, descricao, preco: Number(preco), duracao_minutos: Number(duracao_minutos), imagem_url });
        return res.status(201).json(novo);
      }

      const db = loadDB();
      const novoServico: Servico = {
        id: `s-${Date.now()}`,
        barbeiro_id: 'b-1',
        nome,
        descricao: descricao || '',
        preco: Number(preco),
        duracao_minutos: Number(duracao_minutos),
        imagem_url: imagem_url || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=80',
        ativo: true,
        ordem: db.servicos.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.servicos.push(novoServico);
      saveDB(db);
      res.status(201).json(novoServico);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao criar serviço.' });
    }
  });

  router.patch('/admin/servicos/:id', requireAdmin, validate(schemas.patchService), async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { nome, descricao, preco, duracao_minutos, imagem_url, ativo, ordem } = req.body;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const updated = await storage.updateServico(id, req.barbeiroId, {
          ...(nome !== undefined && { nome }),
          ...(descricao !== undefined && { descricao }),
          ...(preco !== undefined && { preco: Number(preco) }),
          ...(duracao_minutos !== undefined && { duracao_minutos: Number(duracao_minutos) }),
          ...(imagem_url !== undefined && { imagem_url }),
          ...(ativo !== undefined && { ativo: Boolean(ativo) }),
          ...(ordem !== undefined && { ordem: Number(ordem) })
        });
        if (!updated) return res.status(404).json({ error: 'Serviço não encontrado.' });
        return res.json(updated);
      }

      const db = loadDB();
      const item = db.servicos.find(s => s.id === id);
      if (!item) return res.status(404).json({ error: 'Serviço não encontrado.' });
      if (nome !== undefined) item.nome = nome;
      if (descricao !== undefined) item.descricao = descricao;
      if (preco !== undefined) item.preco = Number(preco);
      if (duracao_minutos !== undefined) item.duracao_minutos = Number(duracao_minutos);
      if (imagem_url !== undefined) item.imagem_url = imagem_url;
      if (ativo !== undefined) item.ativo = Boolean(ativo);
      if (ordem !== undefined) item.ordem = Number(ordem);
      item.updated_at = new Date().toISOString();
      saveDB(db);
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao atualizar serviço.' });
    }
  });

  // 4. PRODUCTS CRUD
  router.get('/admin/produtos', requireAdmin, async (req: AuthRequest, res) => {
    try {
      if (isSupabaseConfigured() && req.barbeiroId) {
        const list = await storage.listAllProdutosAdmin(req.barbeiroId);
        return res.json(list);
      }
      const db = loadDB();
      res.json(db.produtos.sort((a,b) => a.ordem - b.ordem));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao listar produtos.' });
    }
  });

  router.post('/admin/produtos', requireAdmin, validate(schemas.createProduct), async (req: AuthRequest, res) => {
    try {
      const { nome, descricao, preco, estoque, imagem_url } = req.body;
      if (!nome || !preco || estoque === undefined) {
        return res.status(400).json({ error: 'Nome, preço e estoque são obrigatórios.' });
      }

      if (isSupabaseConfigured() && req.barbeiroId) {
        const novo = await storage.createProduto(req.barbeiroId, { nome, descricao, preco: Number(preco), estoque: Number(estoque), imagem_url });
        return res.status(201).json(novo);
      }

      const db = loadDB();
      const novo: Produto = {
        id: `p-${Date.now()}`,
        barbeiro_id: 'b-1',
        nome,
        descricao: descricao || '',
        preco: Number(preco),
        estoque: Number(estoque),
        imagem_url: imagem_url || 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&auto=format&fit=crop&q=80',
        ativo: true,
        ordem: db.produtos.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.produtos.push(novo);
      saveDB(db);
      res.status(201).json(novo);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao criar produto.' });
    }
  });

  router.patch('/admin/produtos/:id', requireAdmin, validate(schemas.patchProduct), async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { nome, descricao, preco, estoque, imagem_url, ativo, ordem } = req.body;

      if (isSupabaseConfigured() && req.barbeiroId) {
        const updated = await storage.updateProduto(id, req.barbeiroId, {
          ...(nome !== undefined && { nome }),
          ...(descricao !== undefined && { descricao }),
          ...(preco !== undefined && { preco: Number(preco) }),
          ...(estoque !== undefined && { estoque: Number(estoque) }),
          ...(imagem_url !== undefined && { imagem_url }),
          ...(ativo !== undefined && { ativo: Boolean(ativo) }),
          ...(ordem !== undefined && { ordem: Number(ordem) })
        });
        if (!updated) return res.status(404).json({ error: 'Produto não encontrado.' });
        return res.json(updated);
      }

      const db = loadDB();
      const item = db.produtos.find(p => p.id === id);
      if (!item) return res.status(404).json({ error: 'Produto não encontrado.' });
      if (nome !== undefined) item.nome = nome;
      if (descricao !== undefined) item.descricao = descricao;
      if (preco !== undefined) item.preco = Number(preco);
      if (estoque !== undefined) item.estoque = Number(estoque);
      if (imagem_url !== undefined) item.imagem_url = imagem_url;
      if (ativo !== undefined) item.ativo = Boolean(ativo);
      if (ordem !== undefined) item.ordem = Number(ordem);
      item.updated_at = new Date().toISOString();
      saveDB(db);
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao atualizar produto.' });
    }
  });

  return router;
}
