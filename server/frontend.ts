import express, { Express } from 'express';
import path from 'path';
import fs from 'fs';

// Em dev serve via middleware do Vite; em produção serve dist/ com fallback SPA.
// Na Vercel o CDN cuida dos estáticos e este bloco não é montado.
export async function mountFrontend(app: Express) {
  // --- BIND LIVE VITE MIDDLEWARE (DEV) OR SERVE BUILDS (PROD) ---
  // Vercel handles static file serving via CDN — skip when running serverless.

  if (!process.env.VERCEL || process.env.NODE_ENV !== 'production') {
    if (process.env.NODE_ENV !== 'production') {
      // Import dinâmico: mantém o Vite (dep enorme) fora do bundle serverless da Vercel.
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      app.get('*', async (req, res, next) => {
        if (req.originalUrl.startsWith('/api')) return next();
        try {
          const indexPath = path.resolve(process.cwd(), 'index.html');
          let template = fs.readFileSync(indexPath, 'utf-8');
          template = await vite.transformIndexHtml(req.originalUrl, template);
          res.status(200).set({ 'Content-Type': 'text/html' }).send(template);
        } catch (e) {
          vite.ssrFixStacktrace(e as Error);
          next(e);
        }
      });
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }
}
