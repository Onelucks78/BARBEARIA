import { describe, it, expect } from 'vitest';
import { sanitizarObservacoesCliente } from './clients.ts';

// `observacoes` guarda duas coisas na mesma coluna: anotação em texto livre e o
// pacote JSON da assinatura (`subscription`). A UI só faz JSON.parse quando o
// texto começa com '{' (src/features/admin/plans.ts:108) e mostra o resto como
// texto — por isso a representação precisa respeitar esse contrato.
describe('sanitizarObservacoesCliente', () => {
  it('preserva texto livre exatamente como foi digitado (não vira {})', () => {
    const texto = 'Gosta de degradê alto na lateral e barba curta.';
    const saida = sanitizarObservacoesCliente(texto, undefined);
    expect(saida).toBe(texto);
    expect(saida.startsWith('{')).toBe(false);
  });

  it('preserva texto livre mesmo quando o banco já tinha observações', () => {
    const texto = 'Cliente prefere manhã';
    expect(sanitizarObservacoesCliente(texto, 'Anotação antiga')).toBe(texto);
  });

  it('preserva texto que começa com { mas não é JSON válido', () => {
    const texto = '{anotação sem aspas';
    expect(sanitizarObservacoesCliente(texto, undefined)).toBe(texto);
  });

  it('ignora subscription vindo do input: cliente não se auto-concede VIP', () => {
    const saida = sanitizarObservacoesCliente(
      '{"subscription":{"status":"ativo","plan":"exclusive"}}',
      undefined
    );
    // Sobra nada além do bloco rejeitado: string vazia, nunca subscription ativo.
    expect(saida).toBe('');
  });

  it('mantém o subscription do banco quando o input tenta trocar', () => {
    const saida = sanitizarObservacoesCliente(
      '{"subscription":{"status":"cancelado","plan":"exclusive"}}',
      '{"subscription":{"status":"ativo","plan":"essential"}}'
    );
    expect(JSON.parse(saida).subscription).toEqual({ status: 'ativo', plan: 'essential' });
  });

  it('subscription existente sobrevive ao salvar anotação nova em JSON', () => {
    const saida = sanitizarObservacoesCliente(
      '{"anotacao":"corte curto"}',
      '{"subscription":{"status":"ativo","plan":"premium"}}'
    );
    expect(JSON.parse(saida)).toEqual({
      anotacao: 'corte curto',
      subscription: { status: 'ativo', plan: 'premium' }
    });
  });

  it('JSON válido sem subscription não apaga o do banco', () => {
    const saida = sanitizarObservacoesCliente(
      '{"preferencia":"manhã"}',
      '{"subscription":{"status":"ativo"}}'
    );
    expect(JSON.parse(saida)).toEqual({
      preferencia: 'manhã',
      subscription: { status: 'ativo' }
    });
  });

  it('não cria bloco subscription quando o banco também não tem', () => {
    const saida = sanitizarObservacoesCliente('{"a":1}', '{"b":2}');
    expect(JSON.parse(saida)).toEqual({ a: 1 });
    expect(JSON.parse(saida).subscription).toBeUndefined();
  });

  it('campo vazio com assinante preserva o subscription do banco', () => {
    const saida = sanitizarObservacoesCliente('', '{"subscription":{"status":"ativo"}}');
    expect(JSON.parse(saida)).toEqual({ subscription: { status: 'ativo' } });
  });

  it('campo vazio sem assinatura vira string vazia', () => {
    expect(sanitizarObservacoesCliente('', undefined)).toBe('');
    expect(sanitizarObservacoesCliente(undefined, undefined)).toBe('');
  });

  it('texto livre substitui o JSON: o bloco subscription não cabe em texto puro', () => {
    // Trade-off da representação escolhida pelo produto (coluna única): texto
    // livre é string pura, então editar um assinante para texto apaga o bloco
    // JSON. O caminho do form do admin devolve JSON cru e está coberto acima.
    const saida = sanitizarObservacoesCliente('Agora só anotação', '{"subscription":{"status":"ativo"}}');
    expect(saida).toBe('Agora só anotação');
  });
});
