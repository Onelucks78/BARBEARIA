import React from 'react';
import { ChevronDown, ChevronUp, Clock, Sparkles } from 'lucide-react';
import { Servico } from '../../../types.ts';
import { formatBRL } from '../format.ts';

interface ServicosSectionProps {
  services: Servico[];
  showAllServices: boolean;
  onToggleShowAll: () => void;
  onSelectService: (service: Servico) => void;
}

export default function ServicosSection({
  services,
  showAllServices,
  onToggleShowAll,
  onSelectService
}: ServicosSectionProps) {
  const includesHotTowel = (s: Servico) => {
    const n = s.nome.toLowerCase();
    return n.includes('barba') || n.includes('toalha') || n.includes('vapor') || s.descricao.toLowerCase().includes('toalha');
  };

  const activeServices = Array.isArray(services) ? services.filter(s => s.ativo) : [];

  // Services to render based on toggle limit
  const displayedServices = showAllServices ? activeServices : activeServices.slice(0, 4);

  const renderServiceRow = (s: Servico) => (
    <div 
      key={s.id} 
      className="glass-panel-premium glass-panel-hover rounded-xl p-5 transition-all duration-300 shadow-lg flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between group border border-border/60 hover:border-primary/40 bg-card/60 backdrop-blur-sm"
    >
      <div className="flex gap-4 items-start">
        <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden shrink-0 border border-border/80 relative group-hover:border-primary/50 transition duration-300 shadow-sm">
          <img src={s.imagem_url} alt={s.nome} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" referrerPolicy="no-referrer" />
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-foreground text-lg group-hover:text-primary transition-colors tracking-wide">{s.nome}</h3>
          <p className="text-muted-foreground text-xs line-clamp-2 leading-relaxed max-w-xl">{s.descricao}</p>
          
          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-primary" /> {s.duracao_minutos} min
            </span>
            {includesHotTowel(s) && (
              <>
                <span className="w-1 h-1 bg-muted-foreground/30 rounded-full"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-md border border-primary/20 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-primary" /> Toalha quente inclusa
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="sm:text-right w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-border/60 flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
        <span className="font-bold text-foreground text-xl">
          {formatBRL(s.preco)}
        </span>
        <button 
          type="button"
          onClick={() => {
            onSelectService(s);
          }}
          className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-xs uppercase tracking-widest px-4 py-2.5 rounded-lg shadow-md shadow-primary/20 hover:shadow-primary/35 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-1.5 cursor-pointer text-gold-glow"
        >
          Reservar corte
        </button>
      </div>
    </div>
  );

  return (
    <section id="servicos" className="space-y-8 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-4 gap-2">
        <div>
          <h2 className="font-serif font-bold text-3xl text-foreground tracking-tight">Cortes & Cuidados</h2>
          <p className="text-muted-foreground text-xs mt-1">Serviços executados com toalha de vapor quente e lavagem final inclusas</p>
        </div>
        <span className="text-xs font-bold tracking-widest uppercase bg-muted text-primary border border-border px-3.5 py-1.5 rounded-lg shrink-0 self-start sm:self-auto">
          {activeServices.length} opções disponíveis
        </span>
      </div>

      <div className="space-y-4">
        {displayedServices.map((s) => renderServiceRow(s))}
      </div>

      {/* Toggle button if activeServices count exceeds displayed limit */}
      {activeServices.length > 4 && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onToggleShowAll}
            className="inline-flex items-center gap-2 px-6 py-3 bg-card hover:bg-accent border border-border hover:border-primary/40 rounded-xl text-xs font-bold uppercase tracking-wider text-foreground transition duration-300 shadow-sm cursor-pointer"
          >
            {showAllServices ? (
              <>Ver menos opções <ChevronUp className="w-4 h-4 text-primary" /></>
            ) : (
              <>Ver catálogo completo ({activeServices.length} serviços) <ChevronDown className="w-4 h-4 text-primary" /></>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
