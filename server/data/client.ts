// server/data/client.ts
// Acesso ao cliente Supabase (service role quando disponível) e resolução
// de slug -> barbeiro_id. Sem Supabase configurado, opera sobre db.json.

import { SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseConfigured, anonClient, serviceClient } from '../supabase.ts';
import { loadDB } from './json-store.ts';

export function sb(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return serviceClient() ?? anonClient();
}

export async function resolveBarbeiroId(barbeiroIdOrSlug?: string): Promise<string | undefined> {
  if (!barbeiroIdOrSlug) return undefined;
  // já é UUID?
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(barbeiroIdOrSlug)) {
    return barbeiroIdOrSlug;
  }
  const client = sb();
  if (!client) {
    const db = loadDB();
    const b = db.barbeiros.find(x => x.slug === barbeiroIdOrSlug);
    return b?.id;
  }
  const { data } = await client.from('barbeiros').select('id').eq('slug', barbeiroIdOrSlug).maybeSingle();
  return data?.id;
}
