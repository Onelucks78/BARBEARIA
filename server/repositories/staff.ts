// server/repositories/staff.ts
// Barbearia (perfil público por slug) e equipe de profissionais.

import { sb, resolveBarbeiroId } from '../data/client.ts';
import { loadDB } from '../data/json-store.ts';
import type { Barbeiro, Profissional } from '../../src/types.ts';

function rowToBarbeiro(r: any): Barbeiro {
  return {
    id: r.id,
    nome: r.nome,
    email: r.email,
    telefone: r.telefone,
    avatar_url: r.avatar_url ?? '',
    nome_barbearia: r.nome_barbearia,
    bio: r.bio ?? '',
    slug: r.slug,
    ativo: r.ativo,
    ultimo_acesso_em: r.ultimo_acesso_em,
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

function rowToProfissional(r: any): Profissional {
  return {
    id: r.id,
    barbeiro_id: r.barbeiro_id,
    nome: r.nome,
    avatar_url: r.avatar_url ?? null,
    telefone: r.telefone ?? '',
    bio: r.bio ?? '',
    ativo: r.ativo,
    ordem: r.ordem ?? 0,
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

export async function getBarbeiroBySlug(slug: string): Promise<Barbeiro | null> {
  const client = sb();
  if (!client) {
    const db = loadDB();
    return db.barbeiros.find(b => b.slug === slug) ?? null;
  }
  const { data, error } = await client.from('barbeiros').select('*').eq('slug', slug).eq('ativo', true).single();
  if (error || !data) return null;
  return rowToBarbeiro(data);
}

// Usado pelo admin (todos) e pelo site público (só ativos, via slug)
export async function listProfissionais(
  barbeiroIdOrSlug: string,
  somenteAtivos = false
): Promise<Profissional[]> {
  const client = sb();
  // Limite conhecido do fallback: DBState não modela `profissionais`, então em
  // dev (sem Supabase) a equipe vem vazia. Em produção resolve normalmente.
  if (!client) return [];
  const barbeiroId = await resolveBarbeiroId(barbeiroIdOrSlug);
  if (!barbeiroId) return [];
  let q = client.from('profissionais').select('*').eq('barbeiro_id', barbeiroId);
  if (somenteAtivos) q = q.eq('ativo', true);
  const { data, error } = await q.order('ordem', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToProfissional);
}

export async function createProfissional(barbeiroId: string, payload: {
  nome: string; telefone?: string; bio?: string; avatar_url?: string;
}): Promise<Profissional> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');

  const maxOrdem = await client.from('profissionais').select('ordem')
    .eq('barbeiro_id', barbeiroId).order('ordem', { ascending: false }).limit(1);
  const nextOrdem = ((maxOrdem.data?.[0]?.ordem ?? 0) as number) + 1;

  const { data, error } = await client.from('profissionais').insert({
    barbeiro_id: barbeiroId,
    nome: payload.nome,
    telefone: payload.telefone ?? '',
    bio: payload.bio ?? '',
    avatar_url: payload.avatar_url ?? null,
    ordem: nextOrdem
  }).select('*').single();
  if (error || !data) throw error ?? new Error('Erro ao criar barbeiro');

  // Sem expediente o barbeiro nunca aparece com horário livre — falha silenciosa
  // e confusa. Copia o expediente de quem já existe na barbearia, INCLUINDO
  // o intervalo de almoço.
  const { data: modelo } = await client.from('expedientes')
    .select('profissional_id, dia_semana, hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, ativo')
    .eq('barbeiro_id', barbeiroId)
    .neq('profissional_id', data.id)
    .order('profissional_id')
    .order('dia_semana');

  if (modelo && modelo.length > 0) {
    const primeiro = modelo[0].profissional_id;
    const base = modelo.filter((e: any) => e.profissional_id === primeiro);
    await client.from('expedientes').insert(
      base.map((e: any) => ({
        barbeiro_id: barbeiroId,
        profissional_id: data.id,
        dia_semana: e.dia_semana,
        hora_inicio: e.hora_inicio,
        hora_fim: e.hora_fim,
        intervalo_inicio: e.intervalo_inicio,
        intervalo_fim: e.intervalo_fim,
        ativo: e.ativo
      }))
    );
  }

  return rowToProfissional(data);
}

export async function updateProfissional(id: string, barbeiroId: string, patch: Partial<{
  nome: string; telefone: string; bio: string; avatar_url: string | null; ativo: boolean; ordem: number;
}>): Promise<Profissional | null> {
  const client = sb();
  if (!client) return null;
  const { data, error } = await client.from('profissionais')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id).eq('barbeiro_id', barbeiroId)
    .select('*').single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  if (!data) return null;
  return rowToProfissional(data);
}
