// server/repositories/finance.ts
// Fluxo de caixa (lançamentos), categorias financeiras e estatísticas do dashboard.

import { sb } from '../data/client.ts';
import type { LancamentoFinanceiro, DashboardStats, CategoriaFinanceira } from '../../src/types.ts';

// ---------- FINANCEIRO (Fluxo de Caixa) ----------
// profissionalId: undefined = sem filtro; null = só os da casa; uuid = daquele barbeiro
export async function listLancamentos(
  barbeiroId: string,
  profissionalId?: string | null
): Promise<LancamentoFinanceiro[] | null> {
  const client = sb();
  if (!client) return null;
  let q = client.from('lancamentos_financeiros').select('*')
    .eq('barbeiro_id', barbeiroId).eq('excluido', false);
  if (profissionalId === null) q = q.is('profissional_id', null);
  else if (profissionalId) q = q.eq('profissional_id', profissionalId);
  const { data, error } = await q.order('data', { ascending: false });
  if (error) throw error;
  return (data ?? []) as LancamentoFinanceiro[];
}

export async function createLancamento(barbeiroId: string, input: {
  tipo: 'entrada' | 'saida';
  descricao?: string;
  valor: number;
  categoria?: string;
  forma_pagamento: 'dinheiro' | 'pix' | 'cartao' | 'outro';
  data: string;
  produto_id?: string | null;
  profissional_id?: string | null;
}): Promise<LancamentoFinanceiro | null> {
  const client = sb();
  if (!client) return null;

  const descricao = input.descricao?.trim() || (input.tipo === 'entrada' ? 'entrada' : 'saída');

  // Venda de produto é receita da casa, nunca atribuída a um barbeiro.
  const profissionalId = input.produto_id ? null : (input.profissional_id ?? null);

  const { data, error } = await client.from('lancamentos_financeiros').insert({
    barbeiro_id: barbeiroId,
    profissional_id: profissionalId,
    tipo: input.tipo,
    descricao,
    valor: input.valor,
    categoria: input.categoria || 'Serviços',
    forma_pagamento: input.forma_pagamento,
    agendamento_id: null,
    produto_id: input.produto_id || null,
    data: input.data
  }).select('*').single();
  if (error) throw error;

  // Venda manual de produto: baixa 1 unidade do estoque. O filtro de tenant
  // impede baixar estoque de produto de outra barbearia.
  if (input.tipo === 'entrada' && input.produto_id) {
    const { data: prod } = await client.from('produtos').select('estoque')
      .eq('id', input.produto_id).eq('barbeiro_id', barbeiroId).maybeSingle();
    if (prod && prod.estoque > 0) {
      await client.from('produtos').update({ estoque: prod.estoque - 1 })
        .eq('id', input.produto_id).eq('barbeiro_id', barbeiroId);
    }
  }

  return data as LancamentoFinanceiro;
}

export async function excluirLancamento(barbeiroId: string, id: string): Promise<LancamentoFinanceiro | null> {
  const client = sb();
  if (!client) return null;
  const { data, error } = await client.from('lancamentos_financeiros')
    .update({ excluido: true, updated_at: new Date().toISOString() })
    .eq('id', id).eq('barbeiro_id', barbeiroId)
    .select('*').single();
  if (error || !data) return null;
  return data as LancamentoFinanceiro;
}

export async function patchLancamento(barbeiroId: string, id: string, patch: {
  tipo?: 'entrada' | 'saida';
  descricao?: string;
  valor?: number;
  categoria?: string;
  forma_pagamento?: 'dinheiro' | 'pix' | 'cartao' | 'outro';
  data?: string;
  profissional_id?: string | null;
}): Promise<LancamentoFinanceiro | null> {
  const client = sb();
  if (!client) return null;

  const { data: existing, error: findErr } = await client.from('lancamentos_financeiros')
    .select('*').eq('id', id).eq('barbeiro_id', barbeiroId).maybeSingle();
  if (findErr) throw findErr;
  if (!existing) return null;

  const updatePayload: any = { updated_at: new Date().toISOString() };
  if (patch.tipo !== undefined) updatePayload.tipo = patch.tipo;
  if (patch.descricao !== undefined) {
    const tipo = patch.tipo ?? existing.tipo;
    updatePayload.descricao = patch.descricao.trim() || (tipo === 'entrada' ? 'entrada' : 'saída');
  }
  if (patch.valor !== undefined) updatePayload.valor = patch.valor;
  if (patch.categoria !== undefined) updatePayload.categoria = patch.categoria;
  if (patch.forma_pagamento !== undefined) updatePayload.forma_pagamento = patch.forma_pagamento;
  if (patch.data !== undefined) updatePayload.data = patch.data;
  // Produto continua sendo da casa mesmo se mandarem um barbeiro no patch.
  if (patch.profissional_id !== undefined) {
    updatePayload.profissional_id = existing.produto_id ? null : patch.profissional_id;
  }

  const { data, error } = await client.from('lancamentos_financeiros')
    .update(updatePayload).eq('id', id).eq('barbeiro_id', barbeiroId)
    .select('*').single();
  if (error || !data) return null;
  return data as LancamentoFinanceiro;
}

// ---------- DASHBOARD ----------
// Limite superior do período aplicado a `inicio_em`.
// Data pura (YYYY-MM-DD) vira o começo do dia seguinte com `.lt`: comparar com
// 00:00 do próprio dia descarta o dia inteiro (card "Hoje" zerado, último dia
// do período perdido). Com instante (ISO completo), compara direto com `.lte`.
export function limiteFinalInicioEm(endDate?: string): { op: 'lt' | 'lte'; valor: string } | null {
  if (!endDate) return null;
  const texto = endDate.trim();
  if (texto.length > 10) return { op: 'lte', valor: texto };

  const base = new Date(`${texto}T00:00:00`);
  if (isNaN(base.getTime())) return { op: 'lte', valor: texto };

  const seguinte = new Date(base.getTime());
  seguinte.setDate(seguinte.getDate() + 1);
  const iso = `${seguinte.getFullYear()}-${String(seguinte.getMonth() + 1).padStart(2, '0')}-${String(seguinte.getDate()).padStart(2, '0')}`;
  return { op: 'lt', valor: iso };
}

// Hora (0-23) do bucket do gráfico, lida da STRING.
// `inicio_em` é wall-clock gravado com sufixo Z (10:00Z significa 10:00 local).
// Criar `Date` e deslocar por getTimezoneOffset() empurrava o bucket 3h à frente
// em servidor UTC-3 (na Vercel, UTC, não deslocava) — o gráfico mudava de lugar
// conforme onde o processo roda. A hora é sempre o par em 11-12 de "YYYY-MM-DDTHH:MM".
export function horaDoBucket(iso: string): number | null {
  if (!iso || iso.length < 13) return null;
  if (iso[10] !== 'T' && iso[10] !== ' ') return null;
  const hora = Number(iso.slice(11, 13));
  if (!Number.isInteger(hora) || hora < 0 || hora > 23) return null;
  return hora;
}

export async function getDashboardStats(
  barbeiroId: string,
  startDate?: string,
  endDate?: string,
  isToday?: boolean,
  profissionalId?: string
): Promise<DashboardStats | null> {
  const client = sb();
  if (!client) return null;

  // Busca agendamentos concluídos no intervalo
  let agQ = client.from('agendamentos').select('id, codigo, servico_id, profissional_id, inicio_em, status, preco_cobrado')
    .eq('barbeiro_id', barbeiroId).eq('status', 'concluido');
  if (startDate) agQ = agQ.gte('inicio_em', startDate);
  const limiteFinal = limiteFinalInicioEm(endDate);
  if (limiteFinal) {
    agQ = limiteFinal.op === 'lt'
      ? agQ.lt('inicio_em', limiteFinal.valor)
      : agQ.lte('inicio_em', limiteFinal.valor);
  }
  if (profissionalId) agQ = agQ.eq('profissional_id', profissionalId);
  const { data: concluidos, error: agErr } = await agQ;
  if (agErr) throw agErr;

  // Lançamentos no intervalo (coluna 'data' é YYYY-MM-DD, comparar só com a parte da data)
  const endDateOnly = endDate ? endDate.split('T')[0] : undefined;
  let lfQ = client.from('lancamentos_financeiros').select('*')
    .eq('barbeiro_id', barbeiroId).eq('excluido', false);
  if (startDate) lfQ = lfQ.gte('data', startDate.split('T')[0]);
  if (endDateOnly) lfQ = lfQ.lte('data', endDateOnly);
  if (profissionalId) lfQ = lfQ.eq('profissional_id', profissionalId);
  const { data: lancamentos, error: lfErr } = await lfQ;
  if (lfErr) throw lfErr;

  const lista = (lancamentos ?? []) as any[];
  const completed = (concluidos ?? []) as any[];

  // Fonte ÚNICA do balanço: os lançamentos do período. O agendamento concluído
  // não soma aqui — ele vira lançamento com `agendamento_id` preenchido, então
  // somar `preco_cobrado` de novo duplicaria a receita.
  // `excluido = true` (soft delete) já ficou fora na query.
  let faturamento = 0;
  let produtos = 0;
  let despesas = 0;
  let outrasEntradas = 0;

  for (const l of lista) {
    const valor = Number(l.valor);
    if (l.tipo === 'saida') {
      despesas += valor;
      continue;
    }
    if (l.tipo !== 'entrada') continue;

    faturamento += valor;
    const isProduct = l.produto_id !== null ||
                     (l.categoria ?? '').toLowerCase().includes('produto') ||
                     (l.descricao ?? '').toLowerCase().includes('produto');
    if (isProduct) produtos += valor;
    else if ((l.categoria ?? '') === 'Plano') outrasEntradas += valor;
  }

  // `outrasEntradas` e `produtosVendidos` são RECORTES de faturamento (card
  // informativo), não parcelas a somar de novo.
  const lucro = faturamento - despesas;

  // Counts
  let agendadosQ = client.from('agendamentos')
    .select('id', { count: 'exact', head: true })
    .eq('barbeiro_id', barbeiroId)
    .in('status', ['agendado', 'confirmado']);
  if (profissionalId) agendadosQ = agendadosQ.eq('profissional_id', profissionalId);
  const { count: agendadosCount } = await agendadosQ;

  let concluidosQ = client.from('agendamentos')
    .select('id', { count: 'exact', head: true })
    .eq('barbeiro_id', barbeiroId)
    .eq('status', 'concluido');
  if (profissionalId) concluidosQ = concluidosQ.eq('profissional_id', profissionalId);
  const { count: concluidosCount } = await concluidosQ;

  // --- Build dailyChartData (same logic as db.json path in server.ts) ---
  const hourlyKeys = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'];
  const dailyDetails: Record<string, { cortes: number; produtos: number; outras: number; despesas: number }> = {};

  if (isToday) {
    hourlyKeys.forEach(h => { dailyDetails[h] = { cortes: 0, produtos: 0, outras: 0, despesas: 0 }; });
  }

  const getHourKey = (iso: string) => {
    const hora = horaDoBucket(iso);
    return hora === null ? '12:00' : `${String(hora).padStart(2, '0')}:00`;
  };

  // Mesma fonte do card: só lançamentos. Antes o gráfico somava também
  // `preco_cobrado` dos agendamentos concluídos, o que duplicaria a receita
  // assim que existir o lançamento automático de serviço.
  for (const l of lista) {
    const dateKey = isToday
      ? (l.created_at ? getHourKey(l.created_at) : '12:00')
      : (l.data ?? '').split('T')[0];
    if (!dateKey) continue;
    if (!dailyDetails[dateKey]) dailyDetails[dateKey] = { cortes: 0, produtos: 0, outras: 0, despesas: 0 };
    if (l.tipo === 'saida') {
      dailyDetails[dateKey].despesas += Number(l.valor);
    } else if (l.tipo === 'entrada') {
      const isProduct = l.produto_id !== null ||
        (l.categoria ?? '').toLowerCase().includes('produto') ||
        (l.descricao ?? '').toLowerCase().includes('produto');
      if (isProduct) dailyDetails[dateKey].produtos += Number(l.valor);
      else dailyDetails[dateKey].cortes += Number(l.valor);
    }
  }

  const dailyChartData = Object.keys(dailyDetails)
    .sort()
    .slice(isToday ? -100 : -20)
    .map(date => {
      const d = dailyDetails[date];
      const totalReceitas = d.cortes + d.produtos;
      const totalLucro = totalReceitas - d.despesas;
      return {
        data: date,
        total: Number(totalLucro.toFixed(2)),
        receitas: Number(totalReceitas.toFixed(2)),
        despesas: Number(d.despesas.toFixed(2)),
        lucro: Number(totalLucro.toFixed(2))
      };
    });

  // --- Quebra de faturamento por barbeiro no período ---
  // Receita: mesma fonte do card (lançamentos de entrada, inclusive o serviço
  // concluído que carrega `agendamento_id`). Atendimentos: contagem de
  // agendamentos concluídos, que é o único lugar com essa informação.
  // Produto e despesa da casa caem em "Barbearia".
  const { data: profs } = await client.from('profissionais')
    .select('id, nome').eq('barbeiro_id', barbeiroId).order('ordem');
  const nomePorId = new Map<string, string>((profs ?? []).map((p: any) => [p.id, p.nome]));

  const acc = new Map<string, { receita: number; atendimentos: number }>();
  const acumular = (profissionalId: string | null | undefined) => {
    const key = profissionalId ?? '__casa__';
    const cur = acc.get(key) ?? { receita: 0, atendimentos: 0 };
    acc.set(key, cur);
    return cur;
  };

  for (const l of lista) {
    if (l.tipo !== 'entrada') continue;
    acumular(l.profissional_id).receita += Number(l.valor);
  }
  for (const a of completed) {
    acumular(a.profissional_id).atendimentos += 1;
  }

  const porProfissional = [...acc.entries()]
    .map(([key, v]) => ({
      profissional_id: key === '__casa__' ? null : key,
      nome: key === '__casa__' ? 'Barbearia' : (nomePorId.get(key) ?? 'Barbeiro removido'),
      receita: Number(v.receita.toFixed(2)),
      atendimentos: v.atendimentos
    }))
    .sort((a, b) => b.receita - a.receita);

  return {
    faturamento,
    outrasEntradas,
    produtosVendidos: produtos,
    despesas,
    lucro,
    agendadosCount: agendadosCount ?? 0,
    concluidosCount: concluidosCount ?? 0,
    dailyChartData,
    porProfissional,
    history: lista.sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? '')) as LancamentoFinanceiro[]
  };
}

// ---------- ADMIN: CATEGORIAS FINANCEIRAS ----------
function rowToCategoria(r: any): CategoriaFinanceira {
  return {
    id: r.id,
    nome: r.nome,
    tipo: r.tipo,
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

export async function listCategoriasFinanceiras(barbeiroId: string): Promise<CategoriaFinanceira[]> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');
  const { data, error } = await client.from('categorias_financeiras')
    .select('*').eq('barbeiro_id', barbeiroId).order('nome', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToCategoria);
}

export async function createCategoriaFinanceira(barbeiroId: string, nome: string, tipo: 'entrada' | 'saida'): Promise<CategoriaFinanceira> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');
  const { data, error } = await client.from('categorias_financeiras')
    .insert({ barbeiro_id: barbeiroId, nome, tipo })
    .select('*').single();
  if (error || !data) throw error ?? new Error('Erro ao criar categoria');
  return rowToCategoria(data);
}

export async function updateCategoriaFinanceira(id: string, barbeiroId: string, patch: Partial<{ nome: string; tipo: 'entrada' | 'saida' }>): Promise<CategoriaFinanceira | null> {
  const client = sb();
  if (!client) return null;
  const { data, error } = await client.from('categorias_financeiras')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id).eq('barbeiro_id', barbeiroId).select('*').single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  if (!data) return null;
  return rowToCategoria(data);
}

export async function deleteCategoriaFinanceira(id: string, barbeiroId: string): Promise<boolean> {
  const client = sb();
  if (!client) return false;
  const { error, count } = await client.from('categorias_financeiras')
    .delete({ count: 'exact' })
    .eq('id', id).eq('barbeiro_id', barbeiroId);
  if (error) throw error;
  return (count ?? 0) > 0;
}
