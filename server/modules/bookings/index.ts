import { Router } from 'express';
import { createBookingsRoutes } from './routes.ts';
import { createBookingsAdminRoutes } from './admin-routes.ts';

export function createBookingsRouter(): Router {
  const router = Router();
  router.use(createBookingsRoutes());
  router.use(createBookingsAdminRoutes());
  return router;
}
