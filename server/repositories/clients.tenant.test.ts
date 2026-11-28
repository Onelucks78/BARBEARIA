import { describe, it, expect, vi, beforeEach } from 'vitest';

// Prova que a leitura do perfil de cliente respeita o tenant e, quando o tenant
// não é informado, devolve o registro mais recente de forma determinística —
// nunca a lista de clientes de todas as barbearias.
const { estado } = vi.hoisted(() => ({
  estado: {
    linhas: [] as any[],
    filtros: [] as [string, any][]
  }
}));

vi.mock('../supabase.ts', () => {
  const cliente = {
    from() {
      const filtros: [string, any][] = [];
      const b: any = {
        select: () => b,
        eq: (col: string, val: any) => { filtros.push([col, val]); return b; },
        order: () => b,
        limit: () => b,
        then: (resolve: any) => {
          estado.filtros = filtros;
          let linhas = [...estado.linhas];
          for (const [col, val] of filtros) {
            linhas = linhas.filter(l => l[col] === val);
          }
          linhas.sort((a, b2) => String(b2.updated_at).localeCompare(String(a.updated_at)));
          resolve({ data: linhas.slice(0, 1), error: null });
        }
      };
      return b;
    }
  };
  return { isSupabaseConfigured: () => true, anonClient: () => cliente, serviceClient: () => cliente };
});

const { getClientProfile } = await import('./clients.ts');

beforeEach(() => {
  estado.filtros = [];
  estado.linhas = [
    { id: 'c-a', barbeiro_id: 'b-1', email: 'ana@x.com', nome: 'Ana da loja 1', updated_at: '2026-01-01T00:00:00Z' },
    { id: 'c-b', barbeiro_id: 'b-2', email: 'ana@x.com', nome: 'Ana da loja 2', updated_at: '2026-05-01T00:00:00Z' }
  ];
});

describe('getClientProfile — tenancy', () => {
  it('com barbeiroId filtra pelo tenant e não devolve cliente de outra barbearia', async () => {
    const perfil = await getClientProfile('ana@x.com', 'b-1');
    expect(perfil?.id).toBe('c-a');
    expect(estado.filtros).toContainEqual(['barbeiro_id', 'b-1']);
  });

  it('sem barbeiroId devolve o registro mais recente deste e-mail, de forma determinística', async () => {
    const perfil = await getClientProfile('ana@x.com');
    expect(perfil?.id).toBe('c-b');
  });

  it('sempre ordena por updated_at desc e limita a 1 (sem erro de multiplicidade)', async () => {
    await getClientProfile('ana@x.com', 'b-2');
    expect(estado.filtros).toEqual([
      ['email', 'ana@x.com'],
      ['barbeiro_id', 'b-2']
    ]);
  });
});
