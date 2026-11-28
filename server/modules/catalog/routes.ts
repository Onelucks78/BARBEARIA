import { Router } from 'express';
import * as storage from '../../storage.ts';
import { slugDoTenant } from '../../shared/tenant.ts';

// Catálogo público consumido pelo site: serviços, profissionais, produtos e
// informações da barbearia. Sem autenticação por desenho.
// O tenant vem do deploy (BARBEIRO_SLUG) — nunca de dado do usuário.
export function createCatalogRoutes(): Router {
  const router = Router();

  // --- PUBLIC APIS: SITE GUEST FLOW ---

  // 1. Get Active Services
  router.get('/servicos', async (req, res) => {
    try {
      const servicos = await storage.listActiveServicos(slugDoTenant(req));
      res.json(servicos);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao buscar serviços.' });
    }
  });

  // 1b. Get Active Professionals (barbeiros que atendem)
  router.get('/profissionais', async (req, res) => {
    try {
      const profissionais = await storage.listProfissionais(slugDoTenant(req), true);
      res.json(profissionais);
    } catch (error) {
      console.error('[GET /api/profissionais]', error);
      res.status(500).json({ error: 'Erro ao buscar barbeiros.' });
    }
  });

  // 2. Get Active Products
  router.get('/produtos', async (req, res) => {
    try {
      const produtos = await storage.listActiveProdutos(slugDoTenant(req));
      res.json(produtos);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao buscar produtos.' });
    }
  });

  // 5. Get Barber Public Info
  router.get('/public-info', async (req, res) => {
    try {
      const barber = await storage.getBarbeiroBySlug(slugDoTenant(req));
      if (!barber) return res.status(404).json({ error: 'Barbearia não encontrada.' });
      res.json({
        nome: barber.nome,
        nome_barbearia: barber.nome_barbearia,
        bio: barber.bio,
        avatar_url: barber.avatar_url,
        telefone: barber.telefone,
        email: barber.email,
        slug: barber.slug
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao buscar informações.' });
    }
  });

  return router;
}
