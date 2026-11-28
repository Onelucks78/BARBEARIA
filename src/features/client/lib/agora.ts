// src/features/client/lib/agora.ts
// Instante atual no mesmo referencial dos agendamentos.
//
// `inicio_em` é wall-clock (10:00 local gravado como 10:00Z), então comparar com
// `Date.now()` ou com `new Date()` erra em 3h. Aqui montamos a data/hora LOCAL e
// deixamos `chaveDoWallClock` transformar numa chave comparável.
import { chaveDoWallClock, getLocalDateString } from '../../../lib/data-local.ts';

/** Chave comparável com `chaveDoWallClock(inicio_em)` para o instante local atual. */
export function chaveAgoraWallClock(d: Date = new Date()): number {
  const pad = (n: number) => String(n).padStart(2, '0');
  return chaveDoWallClock(
    `${getLocalDateString(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}
