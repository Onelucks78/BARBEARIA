import React from 'react';
import { Plus, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button.tsx';
import FiltroBarbeiro from '../components/FiltroBarbeiro.tsx';
import { formatBRL } from '../format.ts';
import type { CategoriaFinanceira, LancamentoFinanceiro, Profissional } from '../../../types.ts';
import type { FinanceiroFormState } from '../hooks/useFinanceiroData.ts';

interface FinanceiroTabProps {
  financeiro: LancamentoFinanceiro[];
  categoriasFinanceiras: CategoriaFinanceira[];
  profissionais: Profissional[];
  filtroProfissional: string;
  setFiltroProfissional: React.Dispatch<React.SetStateAction<string>>;
  financeiroForm: FinanceiroFormState;
}

export default function FinanceiroTab({
  financeiro,
  categoriasFinanceiras,
  profissionais,
  filtroProfissional,
  setFiltroProfissional,
  financeiroForm
}: FinanceiroTabProps) {
  const {
    setShowFinanceForm,
    setIsCategoryModalOpen,
    filterCategory,
    setFilterCategory,
    filterFinanceStartDate,
    setFilterFinanceStartDate,
    filterFinanceEndDate,
    setFilterFinanceEndDate,
    financeCurrentPage,
    setFinanceCurrentPage,
    logsPerPage
  } = financeiroForm;

  return (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-normal text-2xl text-foreground tracking-tight">Fluxo de Caixa</h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="text-muted-foreground hover:text-primary hover:border-primary/50 border border-border bg-card px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition shadow-sm"
                  >
                    <Settings className="w-4 h-4" /> Categorias
                  </button>
                  <Button
                    type="button"
                    onClick={() => {
                      setShowFinanceForm(true);
                      setTimeout(() => {
                        const el = document.getElementById('finance-valor') as HTMLInputElement;
                        if (el) el.focus();
                      }, 100);
                    }}
                    className="font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300"
                  >
                    <Plus className="w-4 h-4" /> Registrar Movimentação
                  </Button>
                </div>
              </div>

              <FiltroBarbeiro
                profissionais={profissionais}
                valor={filtroProfissional}
                onChange={setFiltroProfissional}
                incluirCasa
              />


              {/* O modal de lançamento é global e vive no AdminLayout; aqui fica
                  apenas o botão que o abre (showFinanceForm é do shell). */}

              {/* Logs history complete */}
              <div className="space-y-4">

                {/* Search Filters Row */}
                <div className="bg-background border border-border p-4 rounded-sm grid grid-cols-1 sm:grid-cols-3 gap-4 items-end text-xs text-muted-foreground shadow-inner">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-bold block">De (Data Inicial):</span>
                    <input
                      type="date"
                      value={filterFinanceStartDate}
                      onChange={(e) => { setFilterFinanceStartDate(e.target.value); setFinanceCurrentPage(1); }}
                      className="w-full bg-background border border-border text-foreground px-3 py-1.5 rounded-sm focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-bold block">Até (Data Final):</span>
                    <input
                      type="date"
                      value={filterFinanceEndDate}
                      onChange={(e) => { setFilterFinanceEndDate(e.target.value); setFinanceCurrentPage(1); }}
                      className="w-full bg-background border border-border text-foreground px-3 py-1.5 rounded-sm focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-bold block">Filtro de Categoria:</span>
                    <select
                      value={filterCategory}
                      onChange={(e) => { setFilterCategory(e.target.value); setFinanceCurrentPage(1); }}
                      className="w-full bg-background border border-border text-foreground px-3 py-1.5 rounded-sm focus:border-primary focus:outline-none"
                    >
                      <option value="all">Todas as Categorias</option>
                      {Array.from(new Set(categoriasFinanceiras.map(c => c.nome))).map(catName => (
                        <option key={catName} value={catName}>{catName}</option>
                      ))}
                    </select>
                  </div>

                  {(filterFinanceStartDate || filterFinanceEndDate || filterCategory !== 'all') && (
                    <div className="sm:col-span-3 flex justify-end">
                      <button
                        onClick={() => {
                          setFilterFinanceStartDate('');
                          setFilterFinanceEndDate('');
                          setFilterCategory('all');
                          setFinanceCurrentPage(1);
                        }}
                        className="text-xs text-red-600 dark:text-red-400 hover:dark:text-red-300 font-bold uppercase tracking-wider cursor-pointer transition"
                      >
                        Limpar Filtros de Pesquisa
                      </button>
                    </div>
                  )}
                </div>
 
                <div className="overflow-x-auto rounded-sm border border-border bg-card">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-background border-b border-border text-muted-foreground font-semibold text-xs uppercase tracking-[0.1em]">
                        <th className="p-3">Data</th>
                        <th className="p-3">Natureza</th>
                        <th className="p-3">Descrição Operacional</th>
                        <th className="p-3">Marcador</th>
                        <th className="p-3">Método</th>
                        <th className="p-3 text-right">Valor final</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-850 text-muted-foreground">
                      {(() => {
                        const filtered = financeiro.filter(f => {
                          if (filterCategory !== 'all' && f.categoria !== filterCategory) return false;
                          if (filterFinanceStartDate && f.data < filterFinanceStartDate) return false;
                          if (filterFinanceEndDate && f.data > filterFinanceEndDate) return false;
                          return true;
                        });
                        const totalLogs = filtered.length;
                        const totalPages = Math.ceil(totalLogs / logsPerPage) || 1;
                        const activePage = Math.min(financeCurrentPage, totalPages);
                        const indexOfLastLog = activePage * logsPerPage;
                        const indexOfFirstLog = indexOfLastLog - logsPerPage;
                        const currentLogs = filtered.slice(indexOfFirstLog, indexOfLastLog);

                        if (currentLogs.length === 0) {
                          return (
                            <tr>
                              <td colSpan={6} className="p-12 text-center text-muted-foreground text-xs uppercase tracking-wider">
                                Nenhuma movimentação financeira encontrada para os critérios de pesquisa
                              </td>
                            </tr>
                          );
                        }

                        return currentLogs.map(f => (
                          <tr key={f.id} className={`transition duration-150 ${f.excluido ? 'opacity-30 line-through select-none bg-card/10' : 'hover:bg-accent/30'}`}>
                            <td className="p-3 text-xs">{f.data.split('-').reverse().join('/')}</td>
                            <td className="p-3 flex items-center gap-2">
                              <span className={`inline-block px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider ${
                                f.tipo === 'entrada' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                              }`}>
                                {f.tipo === 'entrada' ? 'Entrada' : 'Despesa'}
                              </span>
                              {f.excluido && (
                                <span className="bg-red-100 dark:bg-red-950/50 text-red-500 border border-red-200 dark:border-red-900/30 px-1.5 py-0.5 rounded-sm text-xs uppercase tracking-wider font-extrabold">
                                  Excluído (Histórico)
                                </span>
                              )}
                            </td>
                            <td className="p-3 font-medium text-foreground">
                              {f.excluido ? `[Registro Excluído] ${f.descricao}` : f.descricao}
                            </td>
                            <td className="p-3 text-muted-foreground text-xs">{f.categoria}</td>
                            <td className="p-3 text-xs uppercase text-muted-foreground">{f.forma_pagamento}</td>
                            <td className={`p-3 text-right font-bold ${
                              f.tipo === 'entrada' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {f.tipo === 'entrada' ? '+' : '-'}{formatBRL(f.valor)}
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls block */}
                {(() => {
                  const filtered = financeiro.filter(f => {
                    if (filterCategory !== 'all' && f.categoria !== filterCategory) return false;
                    if (filterFinanceStartDate && f.data < filterFinanceStartDate) return false;
                    if (filterFinanceEndDate && f.data > filterFinanceEndDate) return false;
                    return true;
                  });
                  const totalLogs = filtered.length;
                  const totalPages = Math.ceil(totalLogs / logsPerPage) || 1;
                  const activePage = Math.min(financeCurrentPage, totalPages);
                  const indexOfLastLog = activePage * logsPerPage;
                  const indexOfFirstLog = indexOfLastLog - logsPerPage;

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
                          onClick={() => setFinanceCurrentPage(p => Math.max(p - 1, 1))}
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
                          onClick={() => setFinanceCurrentPage(p => Math.min(p + 1, totalPages))}
                          className="px-3 py-1.5 bg-card border border-border rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 transition cursor-pointer"
                        >
                          Próxima &rarr;
                        </button>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </div>
  );
}
