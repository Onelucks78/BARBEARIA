// server/database.ts
// Barrel de compatibilidade: dados locais (db.json) e cálculo de slots.
// Consumidores continuam importando deste caminho.

export type { DBState } from './data/json-store.ts';
export { loadDB, saveDB } from './data/json-store.ts';
export { minutesToHHMM, hhmmToMinutes, isOverlapping } from './data/time.ts';
export type { SlotState } from './services/slots.ts';
export {
  calculateAvailableSlots,
  calculateAllSlotsWithAvailability
} from './services/slots.ts';
