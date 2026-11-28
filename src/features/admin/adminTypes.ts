// Tipos locais do domínio admin. Não substituem src/types.ts: apenas nomeiam
// estados e uniões que pertencem só ao painel.

export type AdminTab =
  | 'dashboard'
  | 'agenda'
  | 'equipe'
  | 'servicos'
  | 'produtos'
  | 'planos'
  | 'clientes'
  | 'financeiro'
  | 'configuracoes';

export type DashboardPeriod = 'all' | '30' | '7' | 'today';

// 'receitas' existe porque o card de faturamento total filtra cortes + produtos juntos.
export type DashboardCardFilter = 'cortes' | 'produtos' | 'despesas' | 'lucro' | 'receitas' | null;

export interface PlanStats {
  percent: number;
  elapsedDays: number;
  remainingDays: number;
  totalDays: number;
  cycleStart: string;
  cycleEnd: string;
}
