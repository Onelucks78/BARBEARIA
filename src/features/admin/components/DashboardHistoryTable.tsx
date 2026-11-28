import React from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { formatBRL } from '../format.ts';
import type { DashboardStats, LancamentoFinanceiro } from '../../../types.ts';
import type { DashboardCardFilter } from '../adminTypes.ts';

interface DashboardHistoryTableProps {
  dashboardStats: DashboardStats;
  dashboardCardFilter: DashboardCardFilter;
  dashboardCurrentPage: number;
  setDashboardCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  dashboardLogsPerPage: number;
  handleEditFinanceClick: (f: LancamentoFinanceiro) => void;
  handleDeleteFinance: (id: string) => Promise<void>;
}

export default function DashboardHistoryTable({
  dashboardStats,
  dashboardCardFilter,
  dashboardCurrentPage,
  setDashboardCurrentPage,
  dashboardLogsPerPage,
  handleEditFinanceClick,
  handleDeleteFinance
}: DashboardHistoryTableProps) {
  /* Recent activity history logs (shows auto insertion) */
  return (
              <div className="space-y-4">
                <h4 className="text-sm tracking-wide text-foreground font-semibold">Últimas Transações Registradas</h4>
                <div className="overflow-x-auto rounded-sm border border-border bg-card">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-background border-b border-border text-muted-foreground font-semibold text-xs uppercase tracking-wider">
                        <th className="p-3">Data</th>
                        <th className="p-3">Tipo</th>
                        <th className="p-3">Descrição</th>
                        <th className="p-3">Categoria</th>
                        <th className="p-3">Pagamento</th>
                        <th className="p-3 text-right">Valor</th>
                        <th className="p-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-850 font-sans text-muted-foreground">
                      {(() => {
                        let list = [...dashboardStats.history];
                        if (dashboardCardFilter === 'cortes') {
                          list = list.filter(h => h.tipo === 'entrada' && (h.categoria === 'Serviço de Corte' || h.agendamento_id !== null));
                        } else if (dashboardCardFilter === 'produtos') {
                          list = list.filter(h => {
                            return h.tipo === 'entrada' && h.agendamento_id === null && (
                              h.produto_id !== null || 
                              h.categoria === 'Produtos' || 
                              h.categoria === 'Venda de Produtos' || 
                              h.categoria === 'Venda de Produto' || 
                              h.categoria.toLowerCase().includes('produto') ||
                              h.descricao.toLowerCase().includes('produto')
                            );
                          });
                        } else if (dashboardCardFilter === 'despesas') {
                          list = list.filter(h => h.tipo === 'saida');
                        } // 'lucro' acts as showing all since all items contribute to net profit
                        
                        if (list.length === 0) {
                          return (
                            <tr>
                              <td colSpan={7} className="p-8 text-center text-muted-foreground text-xs uppercase tracking-wider">
                                Nenhuma transação correspondente encontrada para este filtro.
                              </td>
                            </tr>
                          );
                        }

                        const totalLogs = list.length;
                        const totalPages = Math.ceil(totalLogs / dashboardLogsPerPage) || 1;
                        const activePage = Math.min(dashboardCurrentPage, totalPages);
                        const indexOfLastLog = activePage * dashboardLogsPerPage;
                        const indexOfFirstLog = indexOfLastLog - dashboardLogsPerPage;
                        const currentLogs = list.slice(indexOfFirstLog, indexOfLastLog);

                        return currentLogs.map((h, i) => (
                          <tr key={h.id} className="hover:bg-accent/30">
                            <td className="p-3 text-xs">{h.data.split('-').reverse().join('/')}</td>
                            <td className="p-3">
                              <span className={`inline-block px-2 py-0.5 rounded-sm text-xs uppercase tracking-wider font-semibold ${
                                h.tipo === 'entrada' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40' : 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/45'
                              }`}>
                                {h.tipo === 'entrada' ? 'entrada' : 'despesa'}
                              </span>
                            </td>
                            <td className="p-3 font-medium text-foreground">{h.descricao}</td>
                            <td className="p-3 text-muted-foreground">{h.categoria}</td>
                            <td className="p-3 capitalize text-xs text-muted-foreground">{h.forma_pagamento}</td>
                            <td className={`p-3 text-right font-bold ${
                              h.tipo === 'entrada' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {h.tipo === 'entrada' ? '+' : '-'}{formatBRL(h.valor)}
                            </td>
                            <td className="p-3 text-right space-x-1 whitespace-nowrap">
                              <button
                                onClick={() => handleEditFinanceClick(h)}
                                className="p-1 text-muted-foreground hover:text-primary transition-colors"
                                title="Editar lançamento"
                              >
                                <Edit className="w-3.5 h-3.5 inline" />
                              </button>
                              <button
                                onClick={() => handleDeleteFinance(h.id)}
                                className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                                title="Excluir do balanço"
                              >
                                <Trash2 className="w-3.5 h-3.5 inline" />
                              </button>
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls block */}
                {(() => {
                  let list = [...dashboardStats.history];
                  if (dashboardCardFilter === 'cortes') {
                    list = list.filter(h => h.tipo === 'entrada' && (h.categoria === 'Serviço de Corte' || h.agendamento_id !== null));
                  } else if (dashboardCardFilter === 'produtos') {
                    list = list.filter(h => {
                      return h.tipo === 'entrada' && h.agendamento_id === null && (
                        h.produto_id !== null || 
                        h.categoria === 'Produtos' || 
                        h.categoria === 'Venda de Produtos' || 
                        h.categoria === 'Venda de Produto' || 
                        h.categoria.toLowerCase().includes('produto') ||
                        h.descricao.toLowerCase().includes('produto')
                      );
                    });
                  } else if (dashboardCardFilter === 'despesas') {
                    list = list.filter(h => h.tipo === 'saida');
                  }

                  const totalLogs = list.length;
                  const totalPages = Math.ceil(totalLogs / dashboardLogsPerPage) || 1;
                  const activePage = Math.min(dashboardCurrentPage, totalPages);
                  const indexOfLastLog = activePage * dashboardLogsPerPage;
                  const indexOfFirstLog = indexOfLastLog - dashboardLogsPerPage;

                  if (totalPages <= 1) return null;

                  return (
                    <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground gap-4">
                      <div>
                        Mostrando <span className="font-bold text-muted-foreground">{indexOfFirstLog + 1}</span> a{' '}
                        <span className="font-bold text-muted-foreground">{Math.min(indexOfLastLog, totalLogs)}</span> de{' '}
                        <span className="font-bold text-muted-foreground">{totalLogs}</span> transações
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={activePage === 1}
                          onClick={() => setDashboardCurrentPage(p => Math.max(p - 1, 1))}
                          className="px-3 py-1.5 bg-card border border-border rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 transition cursor-pointer"
                        >
                          &larr; Anterior
                        </button>
                        <span className="text-muted-foreground font-sans text-xs">
                          Página <span className="font-bold text-primary">{activePage}</span> de <span>{totalPages}</span>
                        </span>
                        <button
                          type="button"
                          disabled={activePage === totalPages}
                          onClick={() => setDashboardCurrentPage(p => Math.min(p + 1, totalPages))}
                          className="px-3 py-1.5 bg-card border border-border rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 transition cursor-pointer"
                        >
                          Próxima &rarr;
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
  );
}
