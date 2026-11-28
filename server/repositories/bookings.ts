// server/repositories/bookings.ts
// Agendamentos: criação (reserva + preço), mudança de status, exclusão,
// listagem do cliente, listagem admin e purge dos antigos.

import { sb } from '../data/client.ts';
import { loadDB, saveDB } from '../data/json-store.ts';
import type { DBState } from '../data/json-store.ts';
import { getTodayLocalDateString } from '../data/time.ts';
import { getBarbeiroBySlug } from './staff.ts';
import { excluirLancamento } from './finance.ts';
import { getAvailableSlots } from '../services/slots.ts';
import { isClientVip, getClientPlan, isServiceEligibleForPlan } from '../services/plans.ts';
import type { Agendamento } from '../../src/types.ts';

function rowToAgendamento(r: any): Agendamento {
  return {
    id: r.codigo ?? r.id, // devolve o #000001 visível quando existir
    barbeiro_id: r.barbeiro_id,
    profissional_id: r.profissional_id,
    servico_id: r.servico_id,
    cliente_id: r.cliente_id,
    nome_cliente: r.nome_cliente,
    telefone_cliente: r.telefone_cliente,
    inicio_em: typeof r.inicio_em === 'string' ? r.inicio_em : new Date(r.inicio_em).toISOString().slice(0, 19),
    fim_em: typeof r.fim_em === 'string' ? r.fim_em : new Date(r.fim_em).toISOString().slice(0, 19),
    status: r.status,
    preco_cobrado: Number(r.preco_cobrado),
    observacao: r.observacao ?? '',
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

export async function purgeOldAgendamentos(barbeiroId: string): Promise<void> {
  const todayStr = getTodayLocalDateString();
  const cutoff = `${todayStr}T00:00:00`;
  const client = sb();
  if (client) {
    try {
      // Só descarta o que não gera receita: cancelado e faltou. `concluido` é a
      // única fonte de receita de serviço desde a migration 013, que removeu o
      // trigger financeiro — apagar concluído faz o faturamento desaparecer.
      await client.from('agendamentos').delete()
        .eq('barbeiro_id', barbeiroId)
        .lt('inicio_em', cutoff)
        .in('status', ['cancelado', 'faltou']);
    } catch (err) {
      console.error('[purgeOldAgendamentos] Erro ao excluir agendamentos antigos:', err);
    }
  } else {
    try {
      const db = loadDB();
      const beforeCount = db.agendamentos.length;
      db.agendamentos = db.agendamentos.filter(a =>
        !(a.barbeiro_id === barbeiroId
          && a.inicio_em < cutoff
          && (a.status === 'cancelado' || a.status === 'faltou'))
      );
      if (db.agendamentos.length !== beforeCount) {
        saveDB(db);
      }
    } catch (err) {
      console.error('[purgeOldAgendamentos db.json]', err);
    }
  }
}

// ---------- CRIAÇÃO DE AGENDAMENTO ----------
export interface CreateBookingInput {
  servico_id: string;
  profissional_id: string;
  data: string;
  horario: string;
  nome_cliente: string;
  telefone_cliente: string;
  observacao?: string;
  cliente_id?: string;
  cliente_email?: string;
}

// Quem cria a reserva. Sessão de cliente manda na identidade; admin pode escolher
// a ficha de um cliente; sem sessão, a reserva é de visitante.
export interface BookingIdentity {
  authUserId?: string;
  email?: string;
  isAdmin?: boolean;
}

export async function createBooking(
  slug: string,
  input: CreateBookingInput,
  identity?: BookingIdentity
): Promise<Agendamento> {
  const client = sb();
  if (!client) {
    throw new Error('createBooking em modo dev ainda roda via server.ts (legado).');
  }

  const barbeiro = await getBarbeiroBySlug(slug);
  if (!barbeiro) throw Object.assign(new Error('Barbearia não encontrada.'), { status: 404 });

  // O barbeiro escolhido tem que ser DESTA barbearia e estar ativo.
  // Sem essa checagem dá para agendar com profissional de outra barbearia.
  const { data: prof, error: profErr } = await client
    .from('profissionais').select('id')
    .eq('id', input.profissional_id)
    .eq('barbeiro_id', barbeiro.id)
    .eq('ativo', true)
    .maybeSingle();
  if (profErr) throw profErr;
  if (!prof) throw Object.assign(new Error('Barbeiro não encontrado ou indisponível.'), { status: 404 });

  // Todo lookup de cliente é escopado na barbearia resolvida pelo slug: sem
  // isso a ficha de outra barbearia (e a assinatura dela) decide o preço.
  const findCliente = async (by: { id?: string; authUserId?: string; email?: string }) => {
    let q = client.from('clientes').select('*').eq('barbeiro_id', barbeiro.id);
    if (by.id) q = q.eq('id', by.id);
    else if (by.authUserId) q = q.eq('auth_user_id', by.authUserId);
    else if (by.email) q = q.eq('email', by.email);
    else return null;
    const { data } = await q.maybeSingle();
    return data ?? null;
  };

  const criarFicha = async (email?: string, authUserId?: string | null) => {
    const { data } = await client.from('clientes').insert({
      barbeiro_id: barbeiro.id,
      auth_user_id: authUserId ?? null,
      nome: input.nome_cliente,
      telefone: input.telefone_cliente,
      email,
      observacoes: 'Auto-cadastrado via agendamento online'
    }).select('*').single();
    return data ?? null;
  };

  // Sessão de cliente: identidade vem do JWT — cliente_id/cliente_email do corpo
  // são ignorados. Admin escolhe a ficha pelo corpo. Visitante anônimo: o e-mail
  // só vincula histórico e nunca concede preço de plano.
  const adminEscolhe = identity?.isAdmin === true;
  const sessaoCliente = !adminEscolhe && Boolean(identity?.authUserId || identity?.email);

  let clientRecord: any = null;

  if (sessaoCliente) {
    clientRecord = identity?.authUserId ? await findCliente({ authUserId: identity.authUserId }) : null;
    if (!clientRecord && identity?.email) clientRecord = await findCliente({ email: identity.email });
    if (!clientRecord && identity?.email) {
      clientRecord = await criarFicha(identity.email, identity.authUserId)
        ?? await findCliente({ email: identity.email });
    }
  } else if (adminEscolhe) {
    clientRecord = (input.cliente_id ? await findCliente({ id: input.cliente_id }) : null)
      ?? (input.cliente_email ? await findCliente({ email: input.cliente_email }) : null);
  } else if (input.cliente_email) {
    clientRecord = await findCliente({ email: input.cliente_email });
    if (!clientRecord) clientRecord = await criarFicha(input.cliente_email);
  }

  const resolvedClienteId: string | null = clientRecord?.id ?? null;
  // Completa telefone faltante só nos caminhos de sessão/visitante (comportamento
  // anterior); o admin já informa o telefone no formulário.
  if (!adminEscolhe && clientRecord && !clientRecord.telefone && input.telefone_cliente) {
    await client.from('clientes').update({ telefone: input.telefone_cliente }).eq('id', clientRecord.id);
  }

  // Preço de plano só com ficha resolvida pelo servidor (sessão ou admin) e
  // assinatura ativa dessa barbearia — nunca a partir de dado do corpo.
  const podeUsarPlano = sessaoCliente || adminEscolhe;
  const isVip = podeUsarPlano && clientRecord ? isClientVip(clientRecord.observacoes) : false;
  const clientPlan = isVip && clientRecord ? getClientPlan(clientRecord.observacoes) : '';

  // Suporta combo: "uuid,uuid"
  const ids = input.servico_id.includes(',') ? input.servico_id.split(',') : [input.servico_id];
  const uniqueIds = Array.from(new Set(ids));
  const { data: servicos, error: srvErr } = await client
    .from('servicos').select('id, nome, preco, duracao_minutos, ativo')
    .in('id', uniqueIds)
    .eq('barbeiro_id', barbeiro.id)
    .eq('ativo', true);
  if (srvErr) throw srvErr;
  if (!servicos || servicos.length !== uniqueIds.length) {
    // Serviço inexistente ou desativado não entra em reserva — e é erro do
    // pedido, não falha do servidor.
    throw Object.assign(new Error('Serviço indisponível ou inexistente.'), { status: 400 });
  }

  const totalPreco = servicos.reduce((s, x) => {
    if (isVip && isServiceEligibleForPlan(x.nome, clientPlan)) {
      return s + 0;
    }
    return s + Number(x.preco);
  }, 0);
  const totalDuracao = servicos.reduce((s, x) => s + x.duracao_minutos, 0);

  // Calcula fim
  const [h, m] = input.horario.split(':').map(Number);
  const fimMin = h * 60 + m + totalDuracao;
  const fimH = Math.floor(fimMin / 60);
  const fimM = fimMin % 60;
  const inicioIso = `${input.data}T${input.horario}:00`;
  const fimIso = `${input.data}T${String(fimH).padStart(2,'0')}:${String(fimM).padStart(2,'0')}:00`;

  // Revalida disponibilidade com a mesma fonte do GET /api/horarios-livres
  // (RPC get_available_slots). Sem isso, chamada direta à API fura bloqueio,
  // feriado, almoço e expediente; a EXCLUDE só barra sobreposição por profissional.
  const slotsLivres = await getAvailableSlots(
    barbeiro.slug, input.data, input.servico_id, input.profissional_id, false
  );
  if (!slotsLivres.some(s => s.horario === input.horario && s.disponivel !== false)) {
    throw Object.assign(new Error('Desculpe, este horário não está mais disponível.'), { status: 409 });
  }

  // Insere — EXCLUDE constraint vai rejeitar conflito se houver
  const { data: ag, error: agErr } = await client.from('agendamentos').insert({
    barbeiro_id: barbeiro.id,
    profissional_id: input.profissional_id,
    servico_id: input.servico_id,
    cliente_id: resolvedClienteId,
    nome_cliente: input.nome_cliente,
    telefone_cliente: input.telefone_cliente,
    inicio_em: inicioIso,
    fim_em: fimIso,
    status: 'agendado',
    preco_cobrado: totalPreco,
    observacao: input.observacao ?? ''
  }).select('*').single();

  if (agErr) {
    // 23P01 = EXCLUDE violado: aquele BARBEIRO já tem horário sobreposto.
    // Outro barbeiro no mesmo horário é permitido e não cai aqui.
    if (agErr.code === '23P01') {
      throw Object.assign(new Error('Desculpe, este horário acabou de ser reservado com este barbeiro. Escolha outro.'), { status: 400 });
    }
    throw agErr;
  }

  return rowToAgendamento(ag);
}

// ---------- RECEITA DE SERVIÇO AO CONCLUIR ----------
// Categoria existente no seed (data/seed/operacao.ts, cat-1, tipo entrada).
const CATEGORIA_SERVICO = 'Serviços';

function descricaoReceita(codigo: string | null | undefined, nomeCliente: string | null | undefined): string {
  const code = codigo ? String(codigo) : '';
  const nome = nomeCliente || 'Cliente';
  return code ? `Serviço ${code} - ${nome}` : `Serviço - ${nome}`;
}

async function lancamentoDeServico(barbeiroId: string, agendamentoId: string) {
  const client = sb();
  if (!client) return null;
  const { data } = await client.from('lancamentos_financeiros')
    .select('id, excluido')
    .eq('barbeiro_id', barbeiroId)
    .eq('agendamento_id', agendamentoId)
    .maybeSingle();
  return data ?? null;
}

// Um agendamento concluído = um lançamento (índice único uq_lanc_agendamento,
// que NÃO ignora linhas excluídas: por isso o estorno é reativado, não reinserido).
async function registrarReceitaDoServico(barbeiroId: string, ag: {
  id: string;
  codigo?: string | null;
  nome_cliente?: string | null;
  preco_cobrado: number;
  profissional_id?: string | null;
}): Promise<void> {
  if (Number(ag.preco_cobrado) <= 0) return;
  const client = sb();
  if (!client) return;

  const receita = {
    profissional_id: ag.profissional_id ?? null,
    tipo: 'entrada',
    descricao: descricaoReceita(ag.codigo, ag.nome_cliente),
    valor: Number(ag.preco_cobrado),
    categoria: CATEGORIA_SERVICO,
    forma_pagamento: 'outro',
    data: getTodayLocalDateString()
  };

  try {
    const lancamento = await lancamentoDeServico(barbeiroId, ag.id);
    if (lancamento?.excluido !== true) return; // já lançado (ou corrida resolvida)

    if (lancamento) {
      // Receita estornada: reativa a mesma linha do agendamento.
      const { error } = await client.from('lancamentos_financeiros')
        .update({ ...receita, excluido: false, updated_at: new Date().toISOString() })
        .eq('id', lancamento.id).eq('barbeiro_id', barbeiroId);
      if (error) throw error;
      return;
    }

    const { error } = await client.from('lancamentos_financeiros').insert({
      barbeiro_id: barbeiroId,
      ...receita,
      agendamento_id: ag.id,
      produto_id: null
    });
    // 23505 = outra requisição lançou o mesmo agendamento em paralelo.
    if (error && error.code !== '23505') throw error;
  } catch (err: any) {
    // O status é a operação principal: falha ao lançar não desfaz a conclusão.
    console.error('[updateBookingStatus] Falha ao lançar a receita do serviço:', err?.message ?? err);
  }
}

async function removerReceitaDoServico(barbeiroId: string, agendamentoId: string): Promise<void> {
  try {
    const lancamento = await lancamentoDeServico(barbeiroId, agendamentoId);
    if (!lancamento || lancamento.excluido === true) return;
    await excluirLancamento(barbeiroId, lancamento.id);
  } catch (err: any) {
    console.error('[updateBookingStatus] Falha ao remover a receita do serviço:', err?.message ?? err);
  }
}

/**
 * Mesma regra de receita para o fallback db.json (usada pelo PATCH do admin).
 * Mutar `db` e devolver true quando o array de lançamentos mudou.
 */
export function ajustarReceitaAgendamentoJson(
  db: DBState,
  agendamento: Agendamento,
  statusAnterior: string
): boolean {
  const existente = db.lancamentos_financeiros.find(l =>
    l.agendamento_id === agendamento.id
  );
  const agora = new Date().toISOString();

  if (agendamento.status === 'concluido') {
    if (Number(agendamento.preco_cobrado) <= 0) return false;

    if (existente) {
      if (existente.excluido !== true) return false; // já lançado
      // Estorno anterior: reativa a mesma linha do agendamento.
      existente.profissional_id = agendamento.profissional_id ?? null;
      existente.tipo = 'entrada';
      existente.descricao = descricaoReceita(agendamento.id, agendamento.nome_cliente);
      existente.valor = Number(agendamento.preco_cobrado);
      existente.categoria = CATEGORIA_SERVICO;
      existente.forma_pagamento = 'outro';
      existente.data = getTodayLocalDateString();
      existente.excluido = false;
      existente.updated_at = agora;
      return true;
    }

    db.lancamentos_financeiros.push({
      id: `lf-servico-${agendamento.id.replace(/^#/, '')}-${Date.now()}`,
      barbeiro_id: agendamento.barbeiro_id,
      profissional_id: agendamento.profissional_id ?? null,
      tipo: 'entrada',
      descricao: descricaoReceita(agendamento.id, agendamento.nome_cliente),
      valor: Number(agendamento.preco_cobrado),
      categoria: CATEGORIA_SERVICO,
      forma_pagamento: 'outro',
      agendamento_id: agendamento.id,
      produto_id: null,
      data: getTodayLocalDateString(),
      created_at: agora,
      updated_at: agora
    });
    return true;
  }

  // Saiu de concluído: a receita não pode ficar órfã.
  if (statusAnterior === 'concluido' && existente && existente.excluido !== true) {
    existente.excluido = true;
    existente.updated_at = agora;
    return true;
  }

  return false;
}

// ---------- UPDATE DE STATUS ----------
export async function updateBookingStatus(
  uuid: string,
  patch: { status?: string; observacao?: string; cliente_id?: string | null; nome_cliente?: string },
  barbeiroId: string
): Promise<Agendamento | null> {
  const client = sb();
  if (!client) {
    throw new Error('updateBookingStatus em modo dev ainda roda via server.ts (legado).');
  }

  // Status anterior decide se a receita entra ou sai.
  const { data: atual, error: atualErr } = await client
    .from('agendamentos')
    .select('id, codigo, status, preco_cobrado, nome_cliente, profissional_id')
    .eq('id', uuid).eq('barbeiro_id', barbeiroId)
    .maybeSingle();
  if (atualErr) throw atualErr;
  if (!atual) return null;

  // O barbeiro_id no filtro impede que um admin altere agendamento de outra barbearia.
  const { data, error } = await client
    .from('agendamentos').update(patch).eq('id', uuid).eq('barbeiro_id', barbeiroId)
    .select('*').single();
  if (error || !data) return null;

  if (patch.status === 'concluido') {
    await registrarReceitaDoServico(barbeiroId, {
      id: uuid,
      codigo: data.codigo ?? atual.codigo,
      nome_cliente: data.nome_cliente ?? atual.nome_cliente,
      preco_cobrado: Number(data.preco_cobrado ?? atual.preco_cobrado),
      profissional_id: data.profissional_id ?? atual.profissional_id
    });
  } else if (patch.status && atual.status === 'concluido') {
    await removerReceitaDoServico(barbeiroId, uuid);
  }

  return rowToAgendamento(data);
}

export async function deleteAgendamento(uuid: string, barbeiroId: string): Promise<boolean> {
  const client = sb();
  if (!client) {
    throw new Error('deleteAgendamento em modo dev ainda roda via server.ts (legado).');
  }
  const { error } = await client.from('agendamentos').delete()
    .eq('id', uuid).eq('barbeiro_id', barbeiroId);
  if (error) throw error;
  return true;
}

// ---------- AGENDAMENTOS DO CLIENTE (Meus Agendamentos) ----------
export async function listClientBookings(
  barbeiroId: string,
  email?: string,
  telefone?: string
): Promise<Agendamento[]> {
  const client = sb();
  if (!client) {
    // Fallback db.json (dev/preview) — sempre escopado no tenant.
    const db = loadDB();
    const matchingClients = db.clientes.filter(c =>
      c.barbeiro_id === barbeiroId && (
        (email && c.email && c.email.toLowerCase() === email.toLowerCase()) ||
        (telefone && c.telefone && c.telefone.replace(/\D/g, '') === telefone.replace(/\D/g, ''))
      )
    );
    const clientIds = matchingClients.map(c => c.id);
    const matched = db.agendamentos.filter(a => {
      if (a.barbeiro_id !== barbeiroId) return false;
      if (a.cliente_id && clientIds.includes(a.cliente_id)) return true;
      if (telefone && a.telefone_cliente) {
        const t1 = a.telefone_cliente.replace(/\D/g, '');
        const t2 = telefone.replace(/\D/g, '');
        if (t1 && t2 && t1 === t2) return true;
      }
      return false;
    });
    return matched.sort((a, b) => b.inicio_em.localeCompare(a.inicio_em));
  }

  // Supabase: busca clientes DESTE tenant que correspondem (email OU telefone)
  let clienteQuery = client.from('clientes').select('id').eq('barbeiro_id', barbeiroId);
  if (email) clienteQuery = clienteQuery.eq('email', email);
  const { data: clientesMatched } = await clienteQuery;
  const ids = (clientesMatched ?? []).map((c: any) => c.id);

  // Busca agendamentos do tenant por cliente_id OU telefone
  let query = client.from('agendamentos').select('*')
    .eq('barbeiro_id', barbeiroId)
    .order('inicio_em', { ascending: false });
  if (ids.length > 0 && telefone) {
    // OR combinando: cliente_id IN (...) OR telefone_cliente = telefone
    query = query.or(`cliente_id.in.(${ids.join(',')}),telefone_cliente.eq.${telefone}`);
  } else if (ids.length > 0) {
    query = query.in('cliente_id', ids);
  } else if (telefone) {
    query = query.eq('telefone_cliente', telefone);
  } else {
    return [];
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(rowToAgendamento);
}

// ---------- ADMIN: AGENDAMENTOS ----------
export async function listAgendamentosAdmin(
  barbeiroId: string,
  profissionalId?: string
): Promise<Agendamento[]> {
  // Purge não é responsabilidade de leitura: a agenda é consultada a cada poll e
  // apagar linha durante o GET some com histórico. Use purgeOldAgendamentos em job próprio.
  const client = sb();
  if (!client) {
    const db = loadDB();
    return [...db.agendamentos].sort((a, b) => a.inicio_em.localeCompare(b.inicio_em));
  }
  let q = client
    .from('agendamentos')
    .select('*')
    .eq('barbeiro_id', barbeiroId);
  if (profissionalId) q = q.eq('profissional_id', profissionalId);
  const { data, error } = await q.order('inicio_em', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToAgendamento);
}
