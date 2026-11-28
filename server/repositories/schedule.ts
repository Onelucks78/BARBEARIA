// server/repositories/schedule.ts
// Expediente semanal, bloqueios de agenda e configuração da barbearia.

import { sb } from '../data/client.ts';
import type { Expediente, Bloqueio } from '../../src/types.ts';

function rowToExpediente(r: any): Expediente {
  return {
    id: r.id,
    barbeiro_id: r.barbeiro_id,
    profissional_id: r.profissional_id,
    dia_semana: r.dia_semana,
    hora_inicio: typeof r.hora_inicio === 'string' ? r.hora_inicio.slice(0, 5) : r.hora_inicio,
    hora_fim: typeof r.hora_fim === 'string' ? r.hora_fim.slice(0, 5) : r.hora_fim,
    intervalo_inicio: typeof r.intervalo_inicio === 'string' ? r.intervalo_inicio.slice(0, 5) : r.intervalo_inicio,
    intervalo_fim: typeof r.intervalo_fim === 'string' ? r.intervalo_fim.slice(0, 5) : r.intervalo_fim,
    ativo: r.ativo,
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

function rowToBloqueio(r: any): Bloqueio {
  return {
    id: r.id,
    barbeiro_id: r.barbeiro_id,
    profissional_id: r.profissional_id ?? null,
    data: r.data,
    hora_inicio: typeof r.hora_inicio === 'string' ? r.hora_inicio.slice(0, 5) : r.hora_inicio,
    hora_fim: typeof r.hora_fim === 'string' ? r.hora_fim.slice(0, 5) : r.hora_fim,
    motivo: r.motivo ?? '',
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

// ---------- ADMIN: EXPEDIENTES / BLOQUEIOS ----------
export async function listConfiguracoes(barbeiroId: string): Promise<{ expedientes: Expediente[]; bloqueios: Bloqueio[] }> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');
  const [{ data: exp, error: expErr }, { data: bloq, error: bloqErr }] = await Promise.all([
    client.from('expedientes').select('*').eq('barbeiro_id', barbeiroId).order('dia_semana', { ascending: true }),
    client.from('bloqueios').select('*').eq('barbeiro_id', barbeiroId).order('data', { ascending: true })
  ]);
  if (expErr) throw expErr;
  if (bloqErr) throw bloqErr;
  return {
    expedientes: (exp ?? []).map(rowToExpediente),
    bloqueios: (bloq ?? []).map(rowToBloqueio)
  };
}

export async function updateExpediente(id: string, barbeiroId: string, patch: Partial<{
  hora_inicio: string; hora_fim: string; intervalo_inicio: string | null; intervalo_fim: string | null; ativo: boolean;
}>): Promise<Expediente | null> {
  const client = sb();
  if (!client) return null;
  const { data, error } = await client.from('expedientes')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id).eq('barbeiro_id', barbeiroId).select('*').single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  if (!data) return null;
  return rowToExpediente(data);
}

// profissionalId ausente = aplica a todos os barbeiros da barbearia
export async function applyDefaultInterval(
  barbeiroId: string,
  intervaloInicio?: string | null,
  intervaloFim?: string | null,
  profissionalId?: string,
  horaInicio?: string,
  horaFim?: string
): Promise<void> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');
  const updateData: any = { updated_at: new Date().toISOString() };
  if (intervaloInicio !== undefined) updateData.intervalo_inicio = intervaloInicio;
  if (intervaloFim !== undefined) updateData.intervalo_fim = intervaloFim;
  if (horaInicio) updateData.hora_inicio = horaInicio;
  if (horaFim) updateData.hora_fim = horaFim;

  let q = client.from('expedientes')
    .update(updateData)
    .eq('barbeiro_id', barbeiroId);
  if (profissionalId) q = q.eq('profissional_id', profissionalId);
  const { error } = await q;
  if (error) throw error;
}

// profissional_id null = feriado, fecha a barbearia toda
export async function createBloqueio(barbeiroId: string, payload: {
  data: string; hora_inicio?: string | null; hora_fim?: string | null; motivo: string;
  profissional_id?: string | null;
}): Promise<Bloqueio> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');

  // Bloqueio de um barbeiro específico só vale se ele for desta barbearia
  if (payload.profissional_id) {
    const { data: prof } = await client.from('profissionais').select('id')
      .eq('id', payload.profissional_id).eq('barbeiro_id', barbeiroId).maybeSingle();
    if (!prof) throw Object.assign(new Error('Barbeiro não encontrado.'), { status: 404 });
  }

  const { data, error } = await client.from('bloqueios').insert({
    barbeiro_id: barbeiroId,
    profissional_id: payload.profissional_id ?? null,
    data: payload.data,
    hora_inicio: payload.hora_inicio ?? null,
    hora_fim: payload.hora_fim ?? null,
    motivo: payload.motivo
  }).select('*').single();
  if (error || !data) throw error ?? new Error('Erro ao criar bloqueio');
  return rowToBloqueio(data);
}

export async function deleteBloqueio(id: string, barbeiroId: string): Promise<boolean> {
  const client = sb();
  if (!client) return false;
  const { error, count } = await client.from('bloqueios')
    .delete({ count: 'exact' })
    .eq('id', id).eq('barbeiro_id', barbeiroId);
  if (error) throw error;
  return (count ?? 0) > 0;
}
