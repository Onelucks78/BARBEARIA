import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // O bundle único passava de 1 MB. Separa por dependência para o
      // navegador poder cachear biblioteca entre deploys e baixar em
      // paralelo. Não muda comportamento nem ordem de execução.
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) return 'vendor_react';
            if (id.includes('/motion/') || id.includes('framer-motion')) return 'vendor_motion';
            if (id.includes('@supabase')) return 'vendor_supabase';
            if (id.includes('lucide-react') || id.includes('react-icons')) return 'vendor_icons';
            return 'vendor';
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true'
        ? null
        : {
            // db.json é escrito pela API em runtime — não pode disparar reload do front
            ignored: ['**/db.json', '**/db.json.tmp']
          },
    },
  };
});
