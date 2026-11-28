import 'dotenv/config';
import { config as loadEnv } from 'dotenv';
loadEnv({ path: '.env.local', override: true });

import { createApp } from './server/app.ts';
import { isSupabaseConfigured, serviceClient, anonClient, setSupabaseOffline } from './server/shared/supabase.ts';

export { createApp };

async function startServer() {
  // Pré-checagem de conectividade — SÓ no servidor local (nunca em serverless).
  // Se o Supabase estiver inacessível, ativa o fallback offline (db.json).
  // Em serverless (Vercel) isso NÃO roda: manter o Supabase como fonte única
  // evita degradar silenciosamente para dados-semente num FS efêmero.
  if (isSupabaseConfigured()) {
    try {
      console.log('[Supabase] Testando conectividade...');
      const client = serviceClient() || anonClient();
      if (client) {
        const { error } = await client.from('barbeiros').select('id').limit(1);
        if (error) throw error;
        console.log('[Supabase] Conectado com sucesso!');
      }
    } catch (err: any) {
      console.warn('[Supabase] Conectividade indisponível. Ativando fallback local offline (db.json).');
      setSupabaseOffline(true);
    }
  }

  const app = await createApp();
  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Barbearia Fullstack Server] rodando em http://0.0.0.0:${PORT}`);
  });
}

// Só sobe o servidor quando executado diretamente (não quando importado pelo
// handler serverless da Vercel, que chama createApp() sozinho).
// O build de produção gera `dist/server.cjs` — por isso .cjs/.mjs/.js entram aqui.
const entry = process.argv[1] ?? '';
const isMainModule = /(?:^|[\\/])server\.(?:ts|cjs|mjs|js)$/.test(entry);

if (isMainModule) {
  // Rodando o bundle compilado: serve `dist/` em vez de subir o middleware do
  // Vite. Sem isso `npm start` levanta o Vite dev em produção.
  if (!process.env.NODE_ENV && /\.(?:cjs|mjs|js)$/.test(entry)) {
    process.env.NODE_ENV = 'production';
  }
  startServer();
}
