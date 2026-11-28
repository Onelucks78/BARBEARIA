// server/repositories/catalog.ts
// Catálogo de serviços e produtos: listagem pública (ativos) e CRUD do admin.

import { sb, resolveBarbeiroId } from '../data/client.ts';
import { loadDB } from '../data/json-store.ts';
import type { Servico, Produto } from '../../src/types.ts';

function rowToServico(r: any): Servico {
  return {
    id: r.id,
    barbeiro_id: r.barbeiro_id,
    nome: r.nome,
    descricao: r.descricao ?? '',
    preco: Number(r.preco),
    duracao_minutos: r.duracao_minutos,
    imagem_url: r.imagem_url ?? '',
    ativo: r.ativo,
    ordem: r.ordem,
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

function rowToProduto(r: any): Produto {
  return {
    id: r.id,
    barbeiro_id: r.barbeiro_id,
    nome: r.nome,
    descricao: r.descricao ?? '',
    preco: Number(r.preco),
    imagem_url: r.imagem_url ?? '',
    estoque: r.estoque,
    ativo: r.ativo,
    ordem: r.ordem,
    created_at: r.created_at,
    updated_at: r.updated_at
  };
}

// ---------- PÚBLICO: SERVIÇOS / PRODUTOS ----------
// O tenant é parte do contrato: sem slug/id resolvido devolve VAZIO — nunca o
// catálogo de todas as barbearias. (`string | undefined` porque os call sites
// ainda mandam o slug de `?slug=`, que o Express tipa como opcional.)
export async function listActiveServicos(barbeiroIdOrSlug: string | undefined): Promise<Servico[]> {
  const barbeiroId = await resolveBarbeiroId(barbeiroIdOrSlug);
  if (!barbeiroId) return [];
  const client = sb();
  if (!client) {
    const db = loadDB();
    return db.servicos
      .filter(s => s.ativo && s.barbeiro_id === barbeiroId)
      .sort((a, b) => a.ordem - b.ordem);
  }
  const { data, error } = await client.from('servicos').select('*')
    .eq('ativo', true).eq('barbeiro_id', barbeiroId)
    .order('ordem', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToServico);
}

export async function listActiveProdutos(barbeiroIdOrSlug: string | undefined): Promise<Produto[]> {
  const barbeiroId = await resolveBarbeiroId(barbeiroIdOrSlug);
  if (!barbeiroId) return [];
  const client = sb();
  if (!client) {
    const db = loadDB();
    return db.produtos
      .filter(p => p.ativo && p.barbeiro_id === barbeiroId)
      .sort((a, b) => a.ordem - b.ordem);
  }
  const { data, error } = await client.from('produtos').select('*')
    .eq('ativo', true).eq('barbeiro_id', barbeiroId)
    .order('ordem', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToProduto);
}

// ---------- ADMIN: SERVIÇOS CRUD ----------
export async function listAllServicosAdmin(barbeiroId: string): Promise<Servico[]> {
  const client = sb();
  if (!client) {
    const db = loadDB();
    return db.servicos.filter(s => s.barbeiro_id === barbeiroId).sort((a, b) => a.ordem - b.ordem);
  }
  const { data, error } = await client
    .from('servicos').select('*').eq('barbeiro_id', barbeiroId).order('ordem', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToServico);
}

export async function createServico(barbeiroId: string, payload: {
  nome: string; descricao?: string; preco: number; duracao_minutos: number; imagem_url?: string;
}): Promise<Servico> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');
  const maxOrdem = await client.from('servicos').select('ordem').eq('barbeiro_id', barbeiroId).order('ordem', { ascending: false }).limit(1);
  const nextOrdem = ((maxOrdem.data?.[0]?.ordem ?? 0) as number) + 1;
  const { data, error } = await client.from('servicos').insert({
    barbeiro_id: barbeiroId,
    nome: payload.nome,
    descricao: payload.descricao ?? '',
    preco: payload.preco,
    duracao_minutos: payload.duracao_minutos,
    imagem_url: payload.imagem_url ?? 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: nextOrdem
  }).select('*').single();
  if (error || !data) throw error ?? new Error('Erro ao criar serviço');
  return rowToServico(data);
}

export async function updateServico(id: string, barbeiroId: string, patch: Partial<{
  nome: string; descricao: string; preco: number; duracao_minutos: number; imagem_url: string; ativo: boolean; ordem: number;
}>): Promise<Servico | null> {
  const client = sb();
  if (!client) return null;
  const { data, error } = await client.from('servicos')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id).eq('barbeiro_id', barbeiroId).select('*').single();
  if (error || !data) return null;
  return rowToServico(data);
}

// ---------- ADMIN: PRODUTOS CRUD ----------
export async function listAllProdutosAdmin(barbeiroId: string): Promise<Produto[]> {
  const client = sb();
  if (!client) {
    const db = loadDB();
    return db.produtos.filter(p => p.barbeiro_id === barbeiroId).sort((a, b) => a.ordem - b.ordem);
  }
  const { data, error } = await client
    .from('produtos').select('*').eq('barbeiro_id', barbeiroId).order('ordem', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToProduto);
}

export async function createProduto(barbeiroId: string, payload: {
  nome: string; descricao?: string; preco: number; estoque: number; imagem_url?: string;
}): Promise<Produto> {
  const client = sb();
  if (!client) throw new Error('Supabase not configured');
  const maxOrdem = await client.from('produtos').select('ordem').eq('barbeiro_id', barbeiroId).order('ordem', { ascending: false }).limit(1);
  const nextOrdem = ((maxOrdem.data?.[0]?.ordem ?? 0) as number) + 1;
  const { data, error } = await client.from('produtos').insert({
    barbeiro_id: barbeiroId,
    nome: payload.nome,
    descricao: payload.descricao ?? '',
    preco: payload.preco,
    estoque: payload.estoque,
    imagem_url: payload.imagem_url ?? 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: nextOrdem
  }).select('*').single();
  if (error || !data) throw error ?? new Error('Erro ao criar produto');
  return rowToProduto(data);
}

export async function updateProduto(id: string, barbeiroId: string, patch: Partial<{
  nome: string; descricao: string; preco: number; estoque: number; imagem_url: string; ativo: boolean; ordem: number;
}>): Promise<Produto | null> {
  const client = sb();
  if (!client) return null;
  const { data, error } = await client.from('produtos')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id).eq('barbeiro_id', barbeiroId).select('*').single();
  if (error || !data) return null;
  return rowToProduto(data);
}
