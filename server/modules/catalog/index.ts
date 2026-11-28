import { Router } from 'express';
import { createCatalogRoutes } from './routes.ts';
import { createCatalogAdminRoutes } from './admin-routes.ts';

export function createCatalogRouter(): Router {
  const router = Router();
  router.use(createCatalogRoutes());
  router.use(createCatalogAdminRoutes());
  return router;
}
