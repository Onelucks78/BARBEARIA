// server/services/plans.ts
// Regras de assinatura/plano: o bloco `subscription` das observações do cliente
// é gravado pelo webhook da Stripe; aqui só se interpreta VIP, tier e elegibilidade.

export function isClientVip(observacoes?: string): boolean {
  if (observacoes) {
    try {
      if (observacoes.trim().startsWith('{')) {
        const parsed = JSON.parse(observacoes);
        return parsed.subscription?.status === 'ativo';
      }
    } catch {}
  }
  return false;
}

// Extrai o plano (essential | premium | exclusive) empacotado nas observações do cliente
export function getClientPlan(observacoes?: string): string {
  if (observacoes) {
    try {
      if (observacoes.trim().startsWith('{')) {
        const parsed = JSON.parse(observacoes);
        return (parsed.subscription?.plan || '').toLowerCase();
      }
    } catch {}
  }
  return '';
}

// Categorias inclusas em cada tier — cada tier é um superset estrito do anterior
export function getPlanCategorias(plan: string): string[] {
  const p = (plan || '').toLowerCase();
  if (p === 'exclusive') return ['corte', 'barba', 'sobrancelha', 'penteado'];
  if (p === 'premium') return ['corte', 'barba'];
  if (p === 'essential') return ['corte'];
  return [];
}

// Categorias que um serviço toca (pode tocar mais de uma, ex: combo "Cabelo + Barba + Sobrancelha").
// Serviços químicos/especiais nunca se qualificam para nenhum plano.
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

// Um serviço só é gratuito no plano se TODAS as categorias que ele toca estiverem inclusas no tier
export function isServiceEligibleForPlan(nome: string, plan: string): boolean {
  const categoriasServico = getServiceCategorias(nome);
  if (categoriasServico.length === 0) return false;
  const categoriasPlano = getPlanCategorias(plan);
  return categoriasServico.every(c => categoriasPlano.includes(c));
}
