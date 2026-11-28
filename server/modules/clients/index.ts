import { Router } from 'express';
import { createClientsRoutes } from './routes.ts';
import { createClientsAdminRoutes } from './admin-routes.ts';

export function createClientsRouter(): Router {
  const router = Router();
  router.use(createClientsRoutes());
  router.use(createClientsAdminRoutes());
  return router;
}
