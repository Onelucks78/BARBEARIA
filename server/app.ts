import express from 'express';
import { attachUser } from './shared/auth.ts';
import { isSupabaseConfigured } from './shared/supabase.ts';
import { createBillingRouter } from './modules/billing/index.ts';
import { createCatalogRouter } from './modules/catalog/index.ts';
import { createBookingsRouter } from './modules/bookings/index.ts';
import { createClientsRouter } from './modules/clients/index.ts';
import { createDashboardRouter } from './modules/dashboard/index.ts';
import { createStaffRouter } from './modules/staff/index.ts';
import { createScheduleRouter } from './modules/schedule/index.ts';
import { createFinanceRouter } from './modules/finance/index.ts';
import { mountFrontend } from './frontend.ts';

export async function createApp() {
  const app = express();

  // MORPH-006: confia no proxy (Vercel/Cloudflare) para resolver req.ip real.
  // Sem isso o rate-limit por IP enxerga o IP do proxy — ou vira 429 coletivo
  // (todo mundo no mesmo balde) ou é trivialmente burlado. Em dev local mantém 1 hop.
  app.set('trust proxy', process.env.VERCEL ? true : 1);

  // MORPH-011: headers mínimos de segurança. CSP propositalmente não adicionada
  // (o voucher de impressão usa HTML inline).
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Body parsers
  // Stripe webhook precisa do body RAW (antes do json parser)
  app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Anexa req.userId / req.barbeiroId / req.isAdmin a partir do JWT do Supabase.
  // Rotas públicas continuam funcionando porque o middleware só preenche req.*.
  app.use(attachUser);

  // --- HEALTH CHECK ---
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      supabaseOffline: !isSupabaseConfigured(),
      serverTime: new Date().toISOString() 
    });
  });

  app.use('/api', createBillingRouter());
  app.use('/api', createCatalogRouter());
  app.use('/api', createBookingsRouter());
  app.use('/api', createClientsRouter());
  app.use('/api', createDashboardRouter());
  app.use('/api', createStaffRouter());
  app.use('/api', createScheduleRouter());
  app.use('/api', createFinanceRouter());

  await mountFrontend(app);

  return app;
}
