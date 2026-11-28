// Ponto de importação estável para consumidores fora de server/shared/.
// A implementação mora em server/shared/supabase.ts; server/storage.ts e
// scripts/ continuam importando deste caminho.
export * from './shared/supabase.ts';
