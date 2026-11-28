import type { Cliente, ClienteSubscription } from '../../types.ts';
import type { PlanStats } from './adminTypes.ts';

// Planos de assinatura recorrente — mesmas 3 chaves canônicas gravadas em subscription.plan
// pelo checkout do cliente (UserLayout). Apenas informativo aqui: a edição dos planos
// acontece no fluxo de checkout, não neste painel.
export interface PlanTier {
  key: 'essential' | 'premium' | 'exclusive';
  label: string;
  price: number;
  features: string[];
  textClass: string;
  borderClass: string;
  badgeClass: string;
}

export const PLAN_TIERS: PlanTier[] = [
  {
    key: 'essential',
    label: 'Essential',
    price: 109.99,
    features: ['Corte ilimitado'],
    textClass: 'text-muted-foreground',
    borderClass: 'border-border',
    badgeClass: 'bg-card text-muted-foreground border border-border'
  },
  {
    key: 'premium',
    label: 'Premium',
    price: 149.99,
    features: ['Corte ilimitado', 'Barba ilimitada'],
    textClass: 'text-primary',
    borderClass: 'border-primary/30',
    badgeClass: 'bg-primary/10 text-primary border border-primary/25'
  },
  {
    key: 'exclusive',
    label: 'Exclusive',
    price: 199.99,
    features: ['Corte ilimitado', 'Barba ilimitada', 'Sobrancelha ilimitada', 'Penteado ilimitado'],
    textClass: 'text-amber-600 dark:text-amber-400',
    borderClass: 'border-amber-300 dark:border-amber-900/50',
    badgeClass: 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40'
  }
];

// Rótulo amigável para uma chave de plano crua; plano legado/desconhecido cai de volta na própria chave.
export const planLabel = (plan: string): string => PLAN_TIERS.find(t => t.key === plan.toLowerCase())?.label ?? plan;

// Classes do badge de plano; plano legado/desconhecido usa um estilo neutro.
export const planBadgeClass = (plan: string): string =>
  PLAN_TIERS.find(t => t.key === plan.toLowerCase())?.badgeClass ?? 'bg-card text-muted-foreground border border-border';

// Helper to get plan progress based on closing on the 5th day of each month
export const getPlanProgress = (): PlanStats => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  let cycleStart = new Date(year, month, 5);
  let cycleEnd = new Date(year, month + 1, 5);

  if (now < cycleStart) {
    cycleStart = new Date(year, month - 1, 5);
    cycleEnd = new Date(year, month, 5);
  }

  const totalMs = cycleEnd.getTime() - cycleStart.getTime();
  const elapsedMs = now.getTime() - cycleStart.getTime();

  const totalDays = Math.round(totalMs / (1000 * 60 * 60 * 24));
  const elapsedDays = Math.max(0, Math.floor(elapsedMs / (1000 * 60 * 60 * 24)));
  const remainingDays = Math.max(0, totalDays - elapsedDays);
  const percent = Math.min(100, Math.max(0, Math.round((elapsedDays / totalDays) * 100)));

  const formatDate = (d: Date) => {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  return {
    percent,
    elapsedDays,
    remainingDays,
    totalDays,
    cycleStart: formatDate(cycleStart),
    cycleEnd: formatDate(cycleEnd),
  };
};

export interface AssinanteVIP {
  cliente: Cliente;
  subscription: ClienteSubscription;
  renovado: boolean;
}

export interface AssinantesPorPlano {
  tier: PlanTier;
  subs: AssinanteVIP[];
}

// Lê a assinatura empacotada como JSON dentro de Cliente.observacoes (mesmo formato usado no checkout do cliente)
export const parseSubscription = (cliente: Cliente): ClienteSubscription | null => {
  if (!cliente.observacoes) return null;
  try {
    if (cliente.observacoes.trim().startsWith('{')) {
      const parsed = JSON.parse(cliente.observacoes);
      if (parsed.subscription) return parsed.subscription as ClienteSubscription;
    }
  } catch {}
  return null;
};

// Clientes com assinatura do Plano VIP, classificados por renovação em dia ou vencida
export const listarAssinantesVIP = (clientes: Cliente[]): AssinanteVIP[] =>
  clientes
    .map(c => ({ cliente: c, subscription: parseSubscription(c) }))
    .filter((x): x is { cliente: Cliente; subscription: ClienteSubscription } => x.subscription !== null)
    .map(x => ({
      ...x,
      renovado: new Date(x.subscription.renews_at) >= new Date()
    }));

// Assinantes agrupados por tier (Essential/Premium/Exclusive) para o resumo da aba Planos
export const agruparAssinantesPorPlano = (assinantesVIP: AssinanteVIP[]): AssinantesPorPlano[] =>
  PLAN_TIERS.map(tier => ({
    tier,
    subs: assinantesVIP.filter(a => (a.subscription.plan || '').toLowerCase() === tier.key)
  }));

// Assinaturas com um valor de plano que não bate com nenhuma das 3 chaves atuais (ex.: dado legado 'VIP')
export const assinantesForaDosPlanos = (assinantesVIP: AssinanteVIP[]): AssinanteVIP[] =>
  assinantesVIP.filter(
    a => !PLAN_TIERS.some(t => t.key === (a.subscription.plan || '').toLowerCase())
  );
