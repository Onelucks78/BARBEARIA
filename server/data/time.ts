// server/data/time.ts
// Helpers puros de tempo/data usados por slots, repositories e fallback JSON.

// Convert minutes past midnight to "HH:MM"
export function minutesToHHMM(m: number): string {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${h.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
}

// Convert "HH:MM" to minutes past midnight
export function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

// Check if two time intervals overlap: [s1, e1] and [s2, e2]
export function isOverlapping(s1: number, e1: number, s2: number, e2: number): boolean {
  return s1 < e2 && e1 > s2;
}

export function getTodayLocalDateString(): string {
  // O servidor roda em UTC e vira o dia antes do horário local (Brasil, UTC-3).
  // Sem isso, o purge apagaria agendamentos do dia local atual depois da meia-noite UTC.
  const d = new Date(Date.now() - 3 * 60 * 60 * 1000);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
