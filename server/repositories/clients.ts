// server/repositories/clients.ts
// Clientes: perfil do próprio cliente (login), CRUD do admin e proteção do
// bloco `subscription` das observações (gravado só pelo webhook da Stripe).

import { sb } from '../data/client.ts';
import { loadDB, saveDB } from '../data/json-store.ts';
import type { Cliente } from '../../src/types.ts';

function rowToCliente(r: any): Cliente {
  return {
    id: r.id,
    barbeiro_id: r.barbeiro_id,
    nome: r.nome,
    telefone: r.telefone ?? '',
    email: r.email ?? '',
    data_nascimento: r.data_nascimento ?? null,
    observacoes: r.observacoes ?? '',
    ativo: r.ativo,
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

function formatNameFromEmail(email: string): string {
  if (!email) return 'Cliente';
  const rawPart = email.split('@')[0] || '';
  const cleaned = rawPart.replace(/[0-9]+/g, ' ').replace(/[\._\-]+/g, ' ');
  const words = cleaned.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'Cliente';
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function cleanClientName(name: string | undefined, email: string): string {
  if (!name || name.includes('@') || name.includes('.com') || name.includes('.') || name.includes('_') || name.includes('-')) {
    const raw = (name && !name.includes('@')) ? name : email;
    return formatNameFromEmail(raw);
  }
  return name;
}

// ---------- PERFIL DO CLIENTE ----------
export interface ClientProfile {
  id?: string;
  nome?: string;
  email?: string;
  telefone?: string;
  foto_url?: string;
  observacoes?: string;
  barbeiro_id?: string;
}

// O tenant é obrigatório no contrato: com `barbeiroId`, a busca fica restrita
// àquela barbearia. Enquanto o call site (server/modules/clients/routes.ts:26)
// não resolve o tenant via `server/shared/tenant.ts`, a busca sem ele continua
// determinística: devolve o registro MAIS RECENTE deste e-mail — nunca uma
// lista e nunca erro silencioso de multiplicidade (o `maybeSingle` antigo
// engolia o erro do PostgREST quando havia duplicata).
export async function getClientProfile(email: string, barbeiroId?: string): Promise<ClientProfile | null> {
  const client = sb();
  if (!client) {
    const db = loadDB();
    const candidatos = db.clientes.filter(c =>
      c.email && c.email.toLowerCase() === email.toLowerCase() &&
      (!barbeiroId || c.barbeiro_id === barbeiroId)
    );
    if (candidatos.length === 0) return null;
    return candidatos.sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))[0];
  }
  let q = client.from('clientes').select('*').eq('email', email);
  if (barbeiroId) q = q.eq('barbeiro_id', barbeiroId);
  const { data, error } = await q.order('updated_at', { ascending: false }).limit(1);
  if (error || !data || data.length === 0) return null;
  return data[0] as ClientProfile;
}

// ---------- SEGURANÇA (MORPH-001) ----------
// O bloco `subscription` das observações (status VIP, plano) é gravado EXCLUSIVAMENTE
// pelo webhook da Stripe. O que o cliente ou o admin mandarem em `observacoes` NUNCA
// pode sobrescrever isso — sem esta proteção, qualquer um se auto-concede VIP (ou o
// admin apaga o VIP de quem paga só por editar a anotação).
//
// `observacoes` também guarda anotação em texto livre. A UI lê assim: se o texto
// começa com '{' é JSON (plano/VIP), senão é texto exibido como está.
// (src/features/admin/plans.ts, src/features/client/hooks/useClientSubscription.ts)
function parseObservacoesJson(texto?: string): Record<string, any> | null {
  if (!texto) return null;
  if (!texto.trim().startsWith('{')) return null;
  try {
    const parsed = JSON.parse(texto);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, any>;
    }
  } catch {}
  return null;
}

export function sanitizarObservacoesCliente(inputObs?: string, existenteObs?: string): string {
  // Texto livre (ou JSON malformado): preserva exatamente o que foi digitado.
  // Virar JSON aqui apagaria a anotação, porque o texto não é objeto parseável.
  if (inputObs !== undefined && inputObs.trim() !== '' && parseObservacoesJson(inputObs) === null) {
    return inputObs;
  }

  const existente = parseObservacoesJson(existenteObs) ?? {};
  const nova = parseObservacoesJson(inputObs) ?? {};

  // `subscription` é sempre o valor existente no banco: nunca vem do input, em
  // nenhum caminho (perfil do cliente, admin, db.json).
  if (existente.subscription !== undefined) {
    nova.subscription = existente.subscription;
  } else {
    delete nova.subscription;
  }

  return Object.keys(nova).length > 0 ? JSON.stringify(nova) : '';
}

export async function upsertClientProfile(input: {
  email: string;
  /** Tenant dono da ficha. Obrigatório no contrato; ver nota em getClientProfile. */
  barbeiroId?: string;
  nome?: string;
  telefone?: string;
  foto_url?: string;
  observacoes?: string;
}): Promise<ClientProfile> {
  const client = sb();
  if (!client) {
    // Fallback db.json
    const db = loadDB();
    let c = db.clientes.find(x =>
      x.email && x.email.toLowerCase() === input.email.toLowerCase() &&
      (!input.barbeiroId || x.barbeiro_id === input.barbeiroId)
    );
    if (c) {
      if (input.nome !== undefined) c.nome = input.nome;
      if (input.telefone !== undefined) c.telefone = input.telefone;
      if (input.foto_url !== undefined) c.foto_url = input.foto_url;
      if (input.observacoes !== undefined) {
        c.observacoes = sanitizarObservacoesCliente(input.observacoes, c.observacoes);
      }
      c.updated_at = new Date().toISOString();
    } else {
      c = {
        id: `c-auto-${Date.now()}`,
        barbeiro_id: input.barbeiroId || 'b-1',
        nome: cleanClientName(input.nome, input.email),
        telefone: input.telefone || '',
        email: input.email,
        data_nascimento: null,
        observacoes: sanitizarObservacoesCliente(input.observacoes, undefined) || 'Cliente cadastrado via login',
        ativo: true,
        foto_url: input.foto_url || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.clientes.push(c);
    }
    saveDB(db);
    return c;
  }

  // Supabase
  const existing = await getClientProfile(input.email, input.barbeiroId);
  if (existing?.id) {
    const update: any = {};
    if (input.nome !== undefined) update.nome = input.nome;
    if (input.telefone !== undefined) update.telefone = input.telefone;
    if (input.foto_url !== undefined) update.foto_url = input.foto_url;
    if (input.observacoes !== undefined) {
      update.observacoes = sanitizarObservacoesCliente(input.observacoes, existing.observacoes);
    }
    const { data, error } = await client
      .from('clientes').update(update).eq('id', existing.id)
      .select('*').single();
    if (error) throw error;
    return data as ClientProfile;
  } else {
    // Precisa de um barbeiro_id pra criar (multi-tenant). O tenant vem do input;
    // o "primeiro barbeiro ativo" é só o legado de quando o call site não o
    // resolve (server/modules/clients/routes.ts:48).
    let barbeiroId = input.barbeiroId;
    if (!barbeiroId) {
      const { data: bar } = await client
        .from('barbeiros').select('id').eq('ativo', true).limit(1).single();
      if (!bar) throw new Error('Nenhum barbeiro ativo encontrado.');
      barbeiroId = bar.id;
    }
    const { data, error } = await client.from('clientes').insert({
      barbeiro_id: barbeiroId,
      email: input.email,
      nome: cleanClientName(input.nome, input.email),
      telefone: input.telefone || '',
      foto_url: input.foto_url || '',
      observacoes: sanitizarObservacoesCliente(input.observacoes, undefined) || 'Cliente auto-cadastrado'
    }).select('*').single();
    if (error) throw error;
    return data as ClientProfile;
  }
}

// ---------- ADMIN: CLIENTES CRUD ----------
export async function listClientesAdmin(barbeiroId: string): Promise<Cliente[]> {
  const client = sb();
  if (!client) {
    const db = loadDB();
    return db.clientes.filter(c => c.ativo && c.barbeiro_id === barbeiroId);
  }
  const { data, error } = await client
    .from('clientes').select('*').eq('barbeiro_id', barbeiroId).eq('ativo', true).order('nome', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToCliente);
}

export async function createCliente(barbeiroId: string, payload: {
  nome: string; telefone: string; email?: string; data_nascimento?: string | null; observacoes?: string;
}): Promise<Cliente> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');
  const { data, error } = await client.from('clientes').insert({
    barbeiro_id: barbeiroId,
    nome: payload.nome,
    telefone: payload.telefone,
    email: payload.email ?? '',
    data_nascimento: payload.data_nascimento ?? null,
    // Cliente novo não tem assinatura: `subscription` não pode vir do input.
    observacoes: sanitizarObservacoesCliente(payload.observacoes, undefined),
    ativo: true
  }).select('*').single();
  if (error || !data) throw error ?? new Error('Erro ao criar cliente');
  return rowToCliente(data);
}

export async function updateCliente(id: string, barbeiroId: string, patch: Partial<{
  nome: string; telefone: string; email: string; data_nascimento: string | null; observacoes: string; ativo: boolean;
}>): Promise<Cliente | null> {
  const client = sb();
  if (!client) return null;

  const update: any = { ...patch, updated_at: new Date().toISOString() };

  // O form do admin devolve o JSON cru das observações. Sem reler o registro,
  // salvar a anotação de um assinante apagaria o bloco `subscription` (VIP).
  if (patch.observacoes !== undefined) {
    const { data: atual, error: findErr } = await client.from('clientes')
      .select('observacoes').eq('id', id).eq('barbeiro_id', barbeiroId).maybeSingle();
    if (findErr) throw findErr;
    update.observacoes = sanitizarObservacoesCliente(patch.observacoes, atual?.observacoes);
  }

  const { data, error } = await client.from('clientes')
    .update(update)
    .eq('id', id).eq('barbeiro_id', barbeiroId).select('*').single();
  // PGRST116 = "no rows returned" (linha não existe/não pertence a esse barbeiro) — é o único
  // caso que deve virar "não encontrado". Qualquer outro erro (ex: valor inválido pra uma
  // coluna) precisa estourar de verdade, senão vira um 404 enganoso.
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  if (!data) return null;
  return rowToCliente(data);
}

export async function deleteCliente(id: string, barbeiroId: string): Promise<boolean> {
  const client = sb();
  if (!client) return false;
  // Soft delete: ativo = false. `count` separa "não achou" de "arquivou".
  const { error, count } = await client.from('clientes')
    .update({ ativo: false, updated_at: new Date().toISOString() }, { count: 'exact' })
    .eq('id', id).eq('barbeiro_id', barbeiroId);
  if (error) return false;
  return (count ?? 0) > 0;
}
