import { describe, it, expect, vi, beforeEach } from 'vitest';

// Repositório de clientes com um Supabase falso: prova o que o código realmente
// grava (o form do admin devolve o JSON cru das observações) sem depender de banco.
const { estado } = vi.hoisted(() => ({
  estado: {
    observacoes: '{"subscription":{"status":"ativo","plan":"premium"},"anotacao":"velha"}',
    count: 0,
    updatePayload: null as any,
    insertPayload: null as any
  }
}));

vi.mock('../supabase.ts', () => {
  const builder = () => {
    const b: any = {
      eq: () => b,
      select: () => b,
      update: (payload: any) => { estado.updatePayload = payload; return b; },
      insert: (payload: any) => { estado.insertPayload = payload; return b; },
      single: async () => ({
        data: { id: 'c-1', barbeiro_id: 'b-1', nome: 'Ana', observacoes: estado.observacoes, ativo: true },
        error: null,
        count: estado.count
      }),
      maybeSingle: async () => ({ data: { observacoes: estado.observacoes }, error: null }),
      then: (resolve: any) => resolve({ error: null, count: estado.count })
    };
    return b;
  };
  const cliente = { from: () => builder() };
  return {
    isSupabaseConfigured: () => true,
    anonClient: () => cliente,
    serviceClient: () => cliente
  };
});

const { createCliente, updateCliente, deleteCliente } = await import('./clients.ts');

beforeEach(() => {
  estado.observacoes = '{"subscription":{"status":"ativo","plan":"premium"},"anotacao":"velha"}';
  estado.count = 1;
  estado.updatePayload = null;
  estado.insertPayload = null;
});

describe('updateCliente — observacoes do form do admin', () => {
  it('salvar o JSON cru do form preserva o subscription do banco', async () => {
    await updateCliente('c-1', 'b-1', {
      observacoes: '{"subscription":{"status":"cancelado"},"anotacao":"nova"}'
    });
    const gravado = JSON.parse(estado.updatePayload.observacoes);
    expect(gravado.subscription).toEqual({ status: 'ativo', plan: 'premium' });
    expect(gravado.anotacao).toBe('nova');
  });

  it('anotação em texto livre é gravada como texto, sem virar JSON', async () => {
    await updateCliente('c-1', 'b-1', { observacoes: 'Gosta de degradê alto' });
    expect(estado.updatePayload.observacoes).toBe('Gosta de degradê alto');
  });

  it('não reescreve observacoes quando o patch não traz o campo', async () => {
    await updateCliente('c-1', 'b-1', { nome: 'Ana Maria' });
    expect(estado.updatePayload.observacoes).toBeUndefined();
  });
});

describe('createCliente — observacoes do admin', () => {
  it('cliente novo não recebe subscription vindo do payload', async () => {
    await createCliente('b-1', {
      nome: 'Ana',
      telefone: '11999998888',
      observacoes: '{"subscription":{"status":"ativo","plan":"exclusive"}}'
    });
    expect(estado.insertPayload.observacoes).toBe('');
  });

  it('cliente novo mantém anotação em texto livre', async () => {
    await createCliente('b-1', {
      nome: 'Ana',
      telefone: '11999998888',
      observacoes: 'Prefere manhã'
    });
    expect(estado.insertPayload.observacoes).toBe('Prefere manhã');
  });
});

describe('deleteCliente — soft delete com count', () => {
  it('retorna false quando nenhuma linha foi arquivada', async () => {
    estado.count = 0;
    expect(await deleteCliente('c-x', 'b-1')).toBe(false);
  });

  it('retorna true quando a linha foi arquivada', async () => {
    estado.count = 1;
    expect(await deleteCliente('c-1', 'b-1')).toBe(true);
  });
});
