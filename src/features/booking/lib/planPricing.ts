import { Servico } from '../../../types.ts';

type LoggedClient = {
  nome: string;
  email: string;
  telefone: string;
  foto_url?: string;
  observacoes?: string;
} | null;

// Espelha server/storage.ts (getPlanCategorias/getServiceCategorias/isServiceEligibleForPlan) —
// preview client-side apenas; o preço cobrado de verdade é sempre calculado no servidor.

export function isVipClient(loggedClient: LoggedClient): boolean {
  if (loggedClient?.observacoes) {
    try {
      if (loggedClient.observacoes.trim().startsWith('{')) {
        const parsed = JSON.parse(loggedClient.observacoes);
        return parsed.subscription?.status === 'ativo';
      }
    } catch {}
  }
  return false;
}

export function clientPlanKey(loggedClient: LoggedClient): string {
  if (loggedClient?.observacoes) {
    try {
      if (loggedClient.observacoes.trim().startsWith('{')) {
        const parsed = JSON.parse(loggedClient.observacoes);
        return (parsed.subscription?.plan || '').toLowerCase();
      }
    } catch {}
  }
  return '';
}

export function getPlanCategorias(plan: string): string[] {
  if (plan === 'exclusive') return ['corte', 'barba', 'sobrancelha', 'penteado'];
  if (plan === 'premium') return ['corte', 'barba'];
  if (plan === 'essential') return ['corte'];
  return [];
}

export function getServiceCategorias(nome: string): string[] {
  const n = nome.toLowerCase();
  const isSpecial = n.includes('pintura') || n.includes('selagem') || n.includes('progressiva') || n.includes('quimica') || n.includes('luzes') || n.includes('colora');
  if (isSpecial) return [];
  const categorias: string[] = [];
  if (n.includes('corte') || n.includes('cabelo')) categorias.push('corte');
  if (n.includes('barba')) categorias.push('barba');
  if (n.includes('sobrancelha')) categorias.push('sobrancelha');
  if (n.includes('penteado')) categorias.push('penteado');
  return categorias;
}

export function isServiceEligibleForPlan(nome: string, plan: string): boolean {
  const categoriasServico = getServiceCategorias(nome);
  if (categoriasServico.length === 0) return false;
  const categoriasPlano = getPlanCategorias(plan);
  return categoriasServico.every(c => categoriasPlano.includes(c));
}

export function getServicePrice(s: Servico, isVip: boolean, clientPlan: string): number {
  if (isVip && isServiceEligibleForPlan(s.nome, clientPlan)) {
    return 0;
  }
  return s.preco;
}
