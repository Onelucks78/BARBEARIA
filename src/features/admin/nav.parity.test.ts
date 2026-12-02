import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// A navegação do painel é declarada em DOIS lugares: o Sidebar do desktop
// (src/components/Layout.tsx) e o MobileNavDrawer. Em 02/12/2026 o item
// "Configurar Planos" existia só no desktop — no celular a aba ficou
// inalcançável e nenhum typecheck acusou. Este teste é a trava: as duas listas
// precisam expor exatamente as mesmas abas.
const raiz = process.cwd();
const ler = (rel: string) => fs.readFileSync(path.join(raiz, rel), 'utf8');

const abasDe = (arquivo: string): string[] =>
  [...new Set([...ler(arquivo).matchAll(/setActiveTab\('([a-z]+)'\)/g)].map(m => m[1]))].sort();

describe('navegação do painel admin', () => {
  it('desktop e mobile expõem exatamente as mesmas abas', () => {
    const desktop = abasDe('src/components/Layout.tsx');
    const mobile = abasDe('src/features/admin/components/MobileNavDrawer.tsx');

    // Mensagem útil em vez de "expected [] to equal [...]".
    expect({ mobile, faltandoNoMobile: desktop.filter(t => !mobile.includes(t)) })
      .toEqual({ mobile: desktop, faltandoNoMobile: [] });
  });
});
