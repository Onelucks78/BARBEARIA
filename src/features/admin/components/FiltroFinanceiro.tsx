import { useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { CategoriaFinanceira } from '../../../types.ts';
import type { FinanceiroFormState } from '../hooks/useFinanceiroData.ts';

interface FiltroFinanceiroProps {
  categoriasFinanceiras: CategoriaFinanceira[];
  financeiroForm: FinanceiroFormState;
}

/** '2026-11-01' -> '01/11' (o resumo do filtro é curto de propósito). */
function dataCurta(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return ano && mes && dia ? `${dia}/${mes}` : iso;
}

/**
 * Filtro de data/categoria do Fluxo de Caixa. Fechado por padrão: o botão mostra
 * só o que está aplicado e o painel abre com o mesmo conteúdo de antes.
 * Os states continuam em useFinanceiroData — aqui só lemos e escrevemos neles.
 */
export default function FiltroFinanceiro({ categoriasFinanceiras, financeiroForm }: FiltroFinanceiroProps) {
  const [aberto, setAberto] = useState(false);
  const {
    filterCategory,
    setFilterCategory,
    filterFinanceStartDate,
    setFilterFinanceStartDate,
    filterFinanceEndDate,
    setFilterFinanceEndDate,
    setFinanceCurrentPage
  } = financeiroForm;

  const temPeriodo = Boolean(filterFinanceStartDate || filterFinanceEndDate);
  const temFiltro = temPeriodo || filterCategory !== 'all';

  // Nada aplicado => resumo vazio, o botão fica só "Filtro".
  const resumo = temFiltro
    ? [
        temPeriodo
          ? `${filterFinanceStartDate ? dataCurta(filterFinanceStartDate) : '…'} – ${filterFinanceEndDate ? dataCurta(filterFinanceEndDate) : '…'}`
          : '',
        filterCategory !== 'all' ? filterCategory : 'Todas as categorias'
      ].filter(Boolean).join(' · ')
    : '';

  return (
    <div className="bg-background border border-border rounded-sm shadow-inner">
      <button
        type="button"
        onClick={() => setAberto(v => !v)}
        aria-expanded={aberto}
        aria-controls="financeiro-filtros"
        className="w-full flex items-center gap-3 px-4 py-3 text-left transition cursor-pointer hover:bg-accent/40"
      >
        <SlidersHorizontal className="w-4 h-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs uppercase tracking-wider font-bold text-muted-foreground">Filtro</span>
          {resumo && <span className="block truncate text-xs text-muted-foreground/80">{resumo}</span>}
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-muted-foreground transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>

      {/* Fica no DOM (apenas escondido) para o aria-controls do botão sempre resolver. */}
      <div
        id="financeiro-filtros"
        className={`border-t border-border p-4 text-xs text-muted-foreground ${aberto ? 'grid grid-cols-1 sm:grid-cols-3 gap-4 items-end' : 'hidden'}`}
      >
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

        {temFiltro && (
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="button"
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
    </div>
  );
}
