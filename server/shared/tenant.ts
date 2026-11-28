// server/shared/tenant.ts
// Resolução de tenant para rotas fora de /admin/*.
//
// O front é white-label de UMA barbearia: o slug do deploy vive no ambiente
// (BARBEIRO_SLUG), nunca no usuário. Multi-tenant fica restrito ao admin, cujo
// barbeiro_id vem do JWT (app_metadata.barbeiro_id).

import type { Request } from 'express';
import { resolveBarbeiroId } from '../data/client.ts';
import type { AuthRequest } from './auth.ts';

const SLUG_PADRAO = 'imperial';
const CACHE_TTL_MS = 5 * 60 * 1000;

// Cache em memória do processo: slug -> id do barbeiro. Evita bater no banco a
// cada request público. `id: null` também é cacheado (slug inexistente).
const cache = new Map<string, { id: string | null; expiraEm: number }>();

/** Barbeiro do admin autenticado. `requireAdmin` já garantiu o vínculo. */
export function adminBarbeiroId(req: AuthRequest): string {
  if (!req.barbeiroId) {
    // Inalcançável atrás de requireAdmin; falha fechada se a ordem mudar.
    throw Object.assign(new Error('Barbearia não identificada no token.'), { status: 401 });
  }
  return req.barbeiroId;
}

/**
 * Slug da barbearia deste deploy. `?slug=` só vale com ALLOW_SLUG_OVERRIDE=true
 * (teste local); em produção o tenant é fixo por ambiente.
 */
export function slugDoTenant(req: Request): string {
  const override = req.query?.slug;
  if (
    process.env.ALLOW_SLUG_OVERRIDE === 'true' &&
    typeof override === 'string' &&
    override.trim() !== ''
  ) {
    return override.trim();
  }
  return process.env.BARBEIRO_SLUG || SLUG_PADRAO;
}

/** Id do barbeiro do slug do deploy, com cache; null quando o slug não existe. */
export async function resolverBarbeiroIdPublico(req: Request): Promise<string | null> {
  const slug = slugDoTenant(req);
  const agora = Date.now();

  const emCache = cache.get(slug);
  if (emCache && emCache.expiraEm > agora) return emCache.id;

  let id: string | null;
  try {
    id = (await resolveBarbeiroId(slug)) ?? null;
  } catch (err) {
    // Falha de banco não vira cache negativo: a próxima request tenta de novo.
    console.error('[tenant] Erro ao resolver barbeiro por slug:', err);
    return null;
  }

  cache.set(slug, { id, expiraEm: agora + CACHE_TTL_MS });
  return id;
}
