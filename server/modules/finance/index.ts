import { Router } from 'express';
import { createFinanceRoutes } from './routes.ts';
import { createCategoriasFinanceirasRoutes } from './categorias-routes.ts';

export function createFinanceRouter(): Router {
  const router = Router();
  router.use(createFinanceRoutes());
  router.use(createCategoriasFinanceirasRoutes());
  return router;
}
