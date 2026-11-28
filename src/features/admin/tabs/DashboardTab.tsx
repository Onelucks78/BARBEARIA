import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Scissors } from 'lucide-react';
import FiltroBarbeiro from '../components/FiltroBarbeiro.tsx';
import DashboardChart from '../components/DashboardChart.tsx';
import DashboardHistoryTable from '../components/DashboardHistoryTable.tsx';
import { formatBRL } from '../format.ts';
import type { DashboardStats, LancamentoFinanceiro, Profissional } from '../../../types.ts';
import type { DashboardCardFilter, DashboardPeriod } from '../adminTypes.ts';

interface DashboardTabProps {
  dashboardStats: DashboardStats | null;
  profissionais: Profissional[];
  filtroProfissional: string;
  setFiltroProfissional: React.Dispatch<React.SetStateAction<string>>;
  dashboardPeriod: DashboardPeriod;
  setDashboardPeriod: (period: DashboardPeriod) => void;
  dashboardCurrentPage: number;
  setDashboardCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  dashboardCardFilter: DashboardCardFilter;
  setDashboardCardFilter: React.Dispatch<React.SetStateAction<DashboardCardFilter>>;
  handleEditFinanceClick: (f: LancamentoFinanceiro) => void;
  handleDeleteFinance: (id: string) => Promise<void>;
}

export default function DashboardTab({
  dashboardStats,
  profissionais,
  filtroProfissional,
  setFiltroProfissional,
  dashboardPeriod,
  setDashboardPeriod,
  dashboardCurrentPage,
  setDashboardCurrentPage,
  dashboardCardFilter,
  setDashboardCardFilter,
  handleEditFinanceClick,
  handleDeleteFinance
}: DashboardTabProps) {
  if (!dashboardStats) return null;

  return (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-normal text-2xl text-foreground tracking-tight">Balanço e Indicadores</h2>
                  <p className="text-muted-foreground text-xs mt-1">Visão financeira de faturamento concluído cruzado com despesas manuais</p>
                </div>

                {/* Period switcher */}
                <div className="flex bg-card p-1 border border-border rounded-sm text-xs font-semibold">
                  <button 
                    onClick={() => { setDashboardPeriod('today'); setDashboardCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-sm transition ${dashboardPeriod === 'today' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Hoje
                  </button>
                  <button 
                    onClick={() => { setDashboardPeriod('7'); setDashboardCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-sm transition ${dashboardPeriod === '7' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Últimos 7 dias
                  </button>
                  <button 
                    onClick={() => { setDashboardPeriod('30'); setDashboardCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-sm transition ${dashboardPeriod === '30' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    30 dias
                  </button>
                  <button 
                    onClick={() => { setDashboardPeriod('all'); setDashboardCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-sm transition ${dashboardPeriod === 'all' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Todo histórico
                  </button>
                </div>
              </div>

              <FiltroBarbeiro
                profissionais={profissionais}
                valor={filtroProfissional}
                onChange={(id) => { setFiltroProfissional(id); setDashboardCurrentPage(1); }}
              />

              {/* Stats bento cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card unificado: Cortes + Produtos = Faturamento Total */}
                <div 
                  onClick={() => setDashboardCardFilter(prev => prev === 'receitas' ? null : 'receitas')}
                  className={`p-4 bg-card border rounded-sm space-y-2 cursor-pointer transition-all duration-200 select-none hover:bg-accent ${
                    dashboardCardFilter === 'receitas' ? 'ring-2 ring-primary border-primary bg-card' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Faturamento Total</span>
                    <Scissors className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="font-bold text-xl text-primary">{formatBRL(dashboardStats.faturamento + (dashboardStats.produtosVendidos || 0))}</h3>
                  <div className="flex items-center gap-3 pt-0.5">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Scissors className="w-3 h-3" />
                      {formatBRL(dashboardStats.faturamento)}
                    </p>
                    <span className="text-xs text-muted-foreground/40">|</span>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {formatBRL(dashboardStats.produtosVendidos || 0)}
                    </p>
                  </div>
                </div>

                <div
                  className="p-4 bg-card border border-border hover:border-primary/40 rounded-sm space-y-2 cursor-pointer transition-all duration-200 select-none hover:bg-accent"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Receita de Planos</span>
                    <DollarSign className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="font-bold text-xl text-primary">{formatBRL(dashboardStats.outrasEntradas || 0)}</h3>
                  <p className="text-xs text-muted-foreground">Assinaturas recorrentes</p>
                </div>

                <div
                  onClick={() => setDashboardCardFilter(prev => prev === 'despesas' ? null : 'despesas')}
                  className={`p-4 bg-card border rounded-sm space-y-2 cursor-pointer transition-all duration-200 select-none hover:bg-accent ${
                    dashboardCardFilter === 'despesas' ? 'ring-2 ring-red-500 border-red-500 bg-card' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Despesas Totais</span>
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  </div>
                  <h3 className="font-bold text-xl text-red-600 dark:text-red-400">{formatBRL(dashboardStats.despesas)}</h3>
                  <p className="text-xs text-muted-foreground">Aluguel, insumos e custos</p>
                </div>

                <div
                  onClick={() => setDashboardCardFilter(prev => prev === 'lucro' ? null : 'lucro')}
                  className={`p-4 bg-card border rounded-sm space-y-2 cursor-pointer transition-all duration-200 select-none ${
                    dashboardCardFilter === 'lucro'
                      ? 'ring-2 ring-emerald-500 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                      : dashboardStats.lucro >= 0
                      ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-accent hover:border-emerald-500'
                      : 'border-red-500/40 text-red-600 dark:text-red-400 hover:bg-accent hover:border-red-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Lucro Líquido</span>
                    <DollarSign className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="font-bold text-xl">{dashboardStats.lucro >= 0 ? '+' : ''}{formatBRL(dashboardStats.lucro)}</h3>
                  <p className="text-xs text-muted-foreground">Saldo líquido final</p>
                </div>
              </div>

              {/* Quebra de faturamento por barbeiro no período.
                  Só aparece quando há mais de uma linha para comparar. */}
              {(dashboardStats.porProfissional?.length ?? 0) > 1 && (
                <div className="border border-border rounded-sm bg-card overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-border">
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">
                      Faturamento por barbeiro
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      No período selecionado. "Barbearia" reúne produtos e receitas sem barbeiro.
                    </p>
                  </div>
                  <div className="divide-y divide-border">
                    {dashboardStats.porProfissional.map((linha) => {
                      const topo = dashboardStats.porProfissional[0]?.receita || 1;
                      const largura = Math.max(2, (linha.receita / topo) * 100);
                      return (
                        <div key={linha.profissional_id ?? 'casa'} className="px-5 py-3.5">
                          <div className="flex items-center justify-between gap-4 mb-2">
                            <span className="text-xs font-semibold text-foreground truncate">
                              {linha.nome}
                            </span>
                            <div className="flex items-center gap-3 shrink-0">
                              {linha.atendimentos > 0 && (
                                <span className="text-xs text-muted-foreground">
                                  {linha.atendimentos} {linha.atendimentos === 1 ? 'atendimento' : 'atendimentos'}
                                </span>
                              )}
                              <span className="text-sm font-bold text-primary">
                                {formatBRL(linha.receita)}
                              </span>
                            </div>
                          </div>
                          <div className="h-1.5 w-full bg-muted rounded-sm overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-sm transition-all duration-500"
                              style={{ width: `${largura}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}


              <DashboardChart dashboardStats={dashboardStats} dashboardCardFilter={dashboardCardFilter} />


              <DashboardHistoryTable
                dashboardStats={dashboardStats}
                dashboardCardFilter={dashboardCardFilter}
                dashboardCurrentPage={dashboardCurrentPage}
                setDashboardCurrentPage={setDashboardCurrentPage}
                dashboardLogsPerPage={40}
                handleEditFinanceClick={handleEditFinanceClick}
                handleDeleteFinance={handleDeleteFinance}
              />
            </div>
  );
}
