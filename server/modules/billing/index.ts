import { Router } from 'express';
import { createBillingRoutes } from './routes.ts';
import { createStripeWebhookRoutes } from './webhook-routes.ts';

// Stripe é autoridade de cobrança: checkout, portal, cancelamento e status da
// assinatura vivem aqui, junto do webhook que grava o estado em clientes.observacoes.
export function createBillingRouter(): Router {
  const router = Router();
  // Webhook primeiro: já chega com body raw (express.raw montado em app.ts).
  router.use(createStripeWebhookRoutes());
  router.use(createBillingRoutes());
  return router;
}
