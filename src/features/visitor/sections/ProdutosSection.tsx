import React from 'react';
import { ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import { Produto } from '../../../types.ts';
import { formatBRL } from '../format.ts';

interface ProdutosSectionProps {
  products: Produto[];
  showAllProducts: boolean;
  onToggleShowAll: () => void;
}

export default function ProdutosSection({
  products,
  showAllProducts,
  onToggleShowAll
}: ProdutosSectionProps) {
  const activeProducts = Array.isArray(products) ? products.filter(p => p.ativo) : [];

  // Products to render based on toggle limit
  const displayedProducts = showAllProducts ? activeProducts : activeProducts.slice(0, 4);

  return (
    <section id="produtos" className="space-y-8 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-4 gap-2">
        <div>
          <h2 className="font-serif font-bold text-3xl text-foreground tracking-tight">Vitrine & Produtos</h2>
          <p className="text-muted-foreground text-xs mt-1">Cosméticos e finalizadores de uso profissional</p>
        </div>
        <span className="text-xs font-bold tracking-widest uppercase bg-muted text-primary border border-border px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
          <ShoppingBag className="w-3.5 h-3.5" /> {activeProducts.length} itens
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {displayedProducts.map((p) => (
          <div 
            key={p.id} 
            className="bg-card border border-border/70 hover:border-primary/40 rounded-2xl p-4 transition-all duration-300 shadow-md hover:shadow-xl flex flex-col justify-between group overflow-hidden"
          >
            <div className="space-y-3">
              <div className="h-44 bg-muted rounded-xl overflow-hidden border border-border/60 relative">
                <img src={p.imagem_url} alt={p.nome} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" referrerPolicy="no-referrer" />
                {p.estoque > 0 ? (
                  <span className="absolute top-2.5 right-2.5 bg-primary/90 text-primary-foreground border border-primary/50 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md shadow-md">
                    Em Estoque
                  </span>
                ) : (
                  <span className="absolute top-2.5 right-2.5 bg-red-500/90 text-white border border-red-400 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md shadow-md">
                    Esgotado
                  </span>
                )}
              </div>
              
              <div className="space-y-1">
                <h3 className="font-bold text-foreground text-base group-hover:text-primary transition-colors">{p.nome}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">{p.descricao}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between">
              <span className="font-bold text-foreground text-lg">
                {formatBRL(p.preco)}
              </span>
              <span className="text-[11px] text-muted-foreground font-medium">
                {p.estoque} unidades
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Toggle button for Products */}
      {activeProducts.length > 4 && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onToggleShowAll}
            className="inline-flex items-center gap-2 px-6 py-3 bg-card hover:bg-accent border border-border hover:border-primary/40 rounded-xl text-xs font-bold uppercase tracking-wider text-foreground transition duration-300 shadow-sm cursor-pointer"
          >
            {showAllProducts ? (
              <>Ver menos produtos <ChevronUp className="w-4 h-4 text-primary" /></>
            ) : (
              <>Ver todos os produtos ({activeProducts.length} itens) <ChevronDown className="w-4 h-4 text-primary" /></>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
