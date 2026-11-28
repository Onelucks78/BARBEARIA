// server/services/slots.ts
// Cálculo de horários livres: algoritmo local (db.json) e ponte para a RPC
// get_available_slots no Supabase.

import { sb } from '../data/client.ts';
import { loadDB } from '../data/json-store.ts';
import { minutesToHHMM, hhmmToMinutes, isOverlapping } from '../data/time.ts';

// Slot inteiro dentro do expediente e fora do intervalo de almoço.
// Espelha a semântica da RPC de slots (supabase/migrations/019_fix_slots_overlap.sql:91-99):
// o slot só existe se couber na janela; encostar no almoço é permitido, cruzar não.
export function slotCabeNaJanela(
  slotStart: number,
  slotEnd: number,
  janelaInicio: number,
  janelaFim: number,
  intervaloInicio: number | null,
  intervaloFim: number | null
): boolean {
  if (slotStart < janelaInicio || slotEnd > janelaFim) return false;
  if (intervaloInicio === null || intervaloFim === null) return true;
  return !isOverlapping(slotStart, slotEnd, intervaloInicio, intervaloFim);
}

// core algorithm: calculate raw free times
export function calculateAvailableSlots(dateStr: string, servicoId: string): string[] {
  const db = loadDB();

  // 1. Get the service to know duration_minutos
  let duration = 0;
  if (servicoId.includes(',')) {
    const ids = servicoId.split(',');
    const selected_servicos = db.servicos.filter(s => ids.includes(s.id) && s.ativo);
    duration = selected_servicos.reduce((sum, s) => sum + s.duracao_minutos, 0);
  } else {
    const servico = db.servicos.find(s => s.id === servicoId && s.ativo);
    if (!servico) return [];
    duration = servico.duracao_minutos;
  }
  if (duration === 0) return [];

  // 2. Get the day of the week correspondency (0-6)
  // Standard formatting of YYYY-MM-DD triggers local time construction if we avoid trailing Z
  const dateObj = new Date(`${dateStr}T12:00:00`);
  const dayOfWeek = dateObj.getDay();

  // 3. Find expediente for this day_semana
  const expediente = db.expedientes.find(ex => ex.dia_semana === dayOfWeek && ex.ativo === true);
  if (!expediente) return []; // No schedule or not active (e.g. Barber closed)

  const startMin = hhmmToMinutes(expediente.hora_inicio);
  const endMin = hhmmToMinutes(expediente.hora_fim);
  const intervaloInicioMin = expediente.intervalo_inicio ? hhmmToMinutes(expediente.intervalo_inicio) : null;
  const intervaloFimMin = expediente.intervalo_fim ? hhmmToMinutes(expediente.intervalo_fim) : null;

  // 4. Candidate windows. O slot INTEIRO precisa caber no expediente e não pode
  // cruzar o almoço. Antes só o início era comparado, então o fallback oferecia
  // serviço que terminava depois do fechamento ou atravessava o intervalo.
  const step = 30; // standard slot booking step
  const candidates: { startMin: number; endMin: number; startStr: string }[] = [];

  for (let current = startMin; current + duration <= endMin; current += step) {
    const currentEnd = current + duration;
    if (!slotCabeNaJanela(current, currentEnd, startMin, endMin, intervaloInicioMin, intervaloFimMin)) continue;
    candidates.push({
      startMin: current,
      endMin: currentEnd,
      startStr: minutesToHHMM(current)
    });
  }

  let availableCandidates = candidates;

  // 5. Filter out windows covered by bloqueios on that date
  const blocksForDay = db.bloqueios.filter(b => b.data === dateStr);
  availableCandidates = availableCandidates.filter(slot => {
    for (const b of blocksForDay) {
      if (b.hora_inicio === null || b.hora_fim === null) {
        // Blocks the whole day
        return false;
      }
      const blockStart = hhmmToMinutes(b.hora_inicio);
      const blockEnd = hhmmToMinutes(b.hora_fim);
      if (isOverlapping(slot.startMin, slot.endMin, blockStart, blockEnd)) {
        return false; // Colision with partial day lock
      }
    }
    return true;
  });

  // 6. Filter out windows colliding with other overlapping appointments
  // (ignore cancelled bookings and skipped ones)
  const activeBookings = db.agendamentos.filter(a => {
    // Check if appointment is on that same date
    const bookingDateStr = a.inicio_em.split('T')[0];
    const isSameDate = bookingDateStr === dateStr;
    const isNotCancelled = a.status !== 'cancelado' && a.status !== 'faltou';
    return isSameDate && isNotCancelled;
  });

  availableCandidates = availableCandidates.filter(slot => {
    for (const app of activeBookings) {
      // Get HH:MM start and end of this booking
      const appStartHhmm = app.inicio_em.split('T')[1].substring(0, 5);
      const appEndHhmm = app.fim_em.split('T')[1].substring(0, 5);

      const appStart = hhmmToMinutes(appStartHhmm);
      const appEnd = hhmmToMinutes(appEndHhmm);

      if (isOverlapping(slot.startMin, slot.endMin, appStart, appEnd)) {
        return false; // Collision with booking
      }
    }
    return true;
  });

  // 7. Return remaining hours as HH:MM strings
  return availableCandidates.map(slot => slot.startStr);
}

export interface SlotState {
  horario: string;
  disponivel: boolean;
  motivo?: 'ocupado' | 'intervalo' | 'bloqueado';
}

export function calculateAllSlotsWithAvailability(dateStr: string, servicoId: string): SlotState[] {
  const db = loadDB();

  let duration = 0;
  if (servicoId.includes(',')) {
    const ids = servicoId.split(',');
    const selected_servicos = db.servicos.filter(s => ids.includes(s.id) && s.ativo);
    duration = selected_servicos.reduce((sum, s) => sum + s.duracao_minutos, 0);
  } else {
    const servico = db.servicos.find(s => s.id === servicoId && s.ativo);
    if (!servico) return [];
    duration = servico.duracao_minutos;
  }
  if (duration === 0) return [];

  const dateObj = new Date(`${dateStr}T12:00:00`);
  const dayOfWeek = dateObj.getDay();

  const expediente = db.expedientes.find(ex => ex.dia_semana === dayOfWeek && ex.ativo === true);
  if (!expediente) return [];

  const startMin = hhmmToMinutes(expediente.hora_inicio);
  const endMin = hhmmToMinutes(expediente.hora_fim);

  const step = 30;
  const candidates: { startMin: number; endMin: number; startStr: string }[] = [];

  for (let current = startMin; current + duration <= endMin; current += step) {
    const currentEnd = current + duration;
    candidates.push({
      startMin: current,
      endMin: currentEnd,
      startStr: minutesToHHMM(current)
    });
  }

  const activeBookings = db.agendamentos.filter(a => {
    const bookingDateStr = a.inicio_em.split('T')[0];
    const isSameDate = bookingDateStr === dateStr;
    const isNotCancelled = a.status !== 'cancelado' && a.status !== 'faltou';
    return isSameDate && isNotCancelled;
  });

  const blocksForDay = db.bloqueios.filter(b => b.data === dateStr);

  const result: SlotState[] = [];

  for (const slot of candidates) {
    // 1. Check Lunch / Interval
    let overlapsLunch = false;
    if (expediente.intervalo_inicio && expediente.intervalo_fim) {
      const intStartMin = hhmmToMinutes(expediente.intervalo_inicio);
      const intEndMin = hhmmToMinutes(expediente.intervalo_fim);
      overlapsLunch = isOverlapping(slot.startMin, slot.endMin, intStartMin, intEndMin);
    }

    // 2. Check blocks (bloqueios)
    let overlapsBlock = false;
    for (const b of blocksForDay) {
      if (b.hora_inicio === null || b.hora_fim === null) {
        overlapsBlock = true;
        break;
      }
      const blockStart = hhmmToMinutes(b.hora_inicio);
      const blockEnd = hhmmToMinutes(b.hora_fim);
      if (isOverlapping(slot.startMin, slot.endMin, blockStart, blockEnd)) {
        overlapsBlock = true;
        break;
      }
    }

    // 3. Check active appointments (agendamentos)
    let overlapsBooking = false;
    for (const app of activeBookings) {
      const appStartHhmm = app.inicio_em.split('T')[1].substring(0, 5);
      const appEndHhmm = app.fim_em.split('T')[1].substring(0, 5);
      const appStart = hhmmToMinutes(appStartHhmm);
      const appEnd = hhmmToMinutes(appEndHhmm);
      if (isOverlapping(slot.startMin, slot.endMin, appStart, appEnd)) {
        overlapsBooking = true;
        break;
      }
    }

    if (overlapsLunch) {
      // Os horários que estiverem em intervalo não existirão, removendo-os totalmente das opções online
    } else if (overlapsBlock) {
      result.push({ horario: slot.startStr, disponivel: false, motivo: 'bloqueado' });
    } else if (overlapsBooking) {
      result.push({ horario: slot.startStr, disponivel: false, motivo: 'ocupado' });
    } else {
      result.push({ horario: slot.startStr, disponivel: true });
    }
  }

  return result;
}

export async function getAvailableSlots(
  slug: string,
  data: string,
  servicoId: string,
  profissionalId: string,
  all: boolean = false
): Promise<{ horario: string; disponivel: boolean; motivo?: string }[]> {
  const client = sb();
  if (!client) {
    // Caminho dev/db.json: não tem múltiplos profissionais, ignora o filtro.
    const slots = all
      ? calculateAllSlotsWithAvailability(data, servicoId)
      : calculateAvailableSlots(data, servicoId);
    return slots.map(s => ({
      horario: s.horario,
      disponivel: s.disponivel,
      motivo: s.motivo
    }));
  }
  const { data: rows, error } = await client.rpc('get_available_slots', {
    p_slug: slug,
    p_data: data,
    p_servico_ids: servicoId, // string CSV, ou UUID único
    p_profissional_id: profissionalId,
    p_all: all
  });
  if (error) throw error;
  return (rows ?? []).map((r: any) => ({
    horario: typeof r.horario === 'string' ? r.horario.slice(0, 5) : r.horario,
    disponivel: r.disponivel,
    motivo: r.motivo ?? undefined
  }));
}
