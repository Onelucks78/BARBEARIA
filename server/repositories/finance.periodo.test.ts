import { describe, it, expect } from 'vitest';
import { limiteFinalInicioEm } from './finance.ts';

// Reproduz a comparação que o filtro do Supabase aplica em `inicio_em`.
// Antes: `lte(inicio_em, endDate)` com endDate truncado para YYYY-MM-DD —
// comparado com 00:00 do próprio dia, descartava o dia inteiro.
function dentroDoPeriodo(inicioEm: string, limite: { op: 'lt' | 'lte'; valor: string } | null): boolean {
  if (!limite) return true;
  return limite.op === 'lt' ? inicioEm < limite.valor : inicioEm <= limite.valor;
}

describe('limiteFinalInicioEm', () => {
  it('com instante completo inclui o último dia (27/11 10:00 dentro de 27/11 23:59:59.999Z)', () => {
    const limite = limiteFinalInicioEm('2026-11-27T23:59:59.999Z');
    expect(limite).toEqual({ op: 'lte', valor: '2026-11-27T23:59:59.999Z' });
    expect(dentroDoPeriodo('2026-11-27T10:00:00', limite)).toBe(true);
    expect(dentroDoPeriodo('2026-11-27T23:00:00', limite)).toBe(true);
    expect(dentroDoPeriodo('2026-11-28T00:00:00', limite)).toBe(false);
  });

  it('com data pura usa o começo do dia seguinte como limite exclusivo', () => {
    const limite = limiteFinalInicioEm('2026-11-27');
    expect(limite).toEqual({ op: 'lt', valor: '2026-11-28' });
    expect(dentroDoPeriodo('2026-11-27T10:00:00', limite)).toBe(true);
    expect(dentroDoPeriodo('2026-11-27T00:00:00', limite)).toBe(true);
    expect(dentroDoPeriodo('2026-11-28T00:00:00', limite)).toBe(false);
  });

  it('vira mês e ano corretamente', () => {
    expect(limiteFinalInicioEm('2026-12-31')).toEqual({ op: 'lt', valor: '2027-01-01' });
    expect(limiteFinalInicioEm('2026-02-28')).toEqual({ op: 'lt', valor: '2026-03-01' });
  });

  it('sem data final, não filtra', () => {
    expect(limiteFinalInicioEm(undefined)).toBeNull();
    expect(limiteFinalInicioEm('')).toBeNull();
  });
});
