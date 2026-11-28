// src/lib/data-local.ts
// Convenção de data/hora do projeto, em um lugar só.
//
// O backend grava `inicio_em` como "wall clock": 10:00 no fuso da barbearia é
// gravado como 10:00Z (ver server/repositories/bookings.ts e a RPC de slots).
// Portanto, para EXIBIR, leia os componentes da string ISO. Passar por
// `new Date(...)` converte para o fuso do navegador e mostra 3h a menos (UTC-3).
//
// Para "que dia é hoje", use getLocalDateString: ele devolve o dia no fuso do
// navegador, que é o que o barbeiro e o cliente enxergam.

/** "YYYY-MM-DD" do dia local do navegador (não do UTC). */
export function getLocalDateString(d: Date = new Date()): string {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .split('T')[0];
}

/** "HH:MM" a partir de um datetime wall-clock ("2026-11-27T10:00:00+00:00" -> "10:00"). */
export function horaDoWallClock(iso?: string | null): string {
  if (!iso) return '';
  const m = /(\d{2}):(\d{2})/.exec(iso.slice(iso.indexOf('T') + 1));
  return m ? `${m[1]}:${m[2]}` : '';
}

/** "DD/MM/YYYY" a partir de um datetime wall-clock ("2026-11-27T10:00..." -> "27/11/2026"). */
export function dataDoWallClock(iso?: string | null): string {
  if (!iso) return '';
  const d = iso.slice(0, 10).split('-');
  return d.length === 3 ? `${d[2]}/${d[1]}/${d[0]}` : '';
}

/** Chave de comparação/ordenação a partir de datetime wall-clock (mantém o instante literal). */
export function chaveDoWallClock(iso?: string | null): number {
  if (!iso) return 0;
  // Compara como se fosse UTC: o instante gravado é o que importa, não o fuso.
  const t = Date.parse(`${iso.slice(0, 19)}Z`);
  return Number.isNaN(t) ? 0 : t;
}
