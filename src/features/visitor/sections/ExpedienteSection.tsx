import React from 'react';
import { Clock3 } from 'lucide-react';

export default function ExpedienteSection() {
  return (
    <section className="glass-panel-premium text-muted-foreground rounded-2xl p-6 sm:p-8 shadow-xl space-y-4 border border-border bg-card/60">
      <h3 className="font-serif font-bold text-xl flex items-center gap-2.5 text-primary border-b border-border/60 pb-3">
        <Clock3 className="w-5 h-5 text-primary" /> Expediente Imperial
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="p-3.5 bg-background/50 border border-border/60 rounded-xl space-y-1">
          <span className="font-bold text-muted-foreground uppercase tracking-wider text-[10px] block">Segunda a Sexta:</span>
          <span className="text-foreground font-semibold">09:00h às 19:00h</span>
        </div>
        <div className="p-3.5 bg-background/50 border border-border/60 rounded-xl space-y-1">
          <span className="font-bold text-muted-foreground uppercase tracking-wider text-[10px] block">Intervalo Almoço:</span>
          <span className="text-foreground font-semibold">12:00h às 13:30h</span>
        </div>
        <div className="p-3.5 bg-background/50 border border-border/60 rounded-xl space-y-1">
          <span className="font-bold text-muted-foreground uppercase tracking-wider text-[10px] block">Sábado:</span>
          <span className="text-foreground font-semibold">08:00h às 18:00h</span>
        </div>
        <div className="p-3.5 bg-background/50 border border-border/60 rounded-xl space-y-1">
          <span className="font-bold text-muted-foreground uppercase tracking-wider text-[10px] block">Domingos e Feriados:</span>
          <span className="text-muted-foreground font-semibold">Fechado</span>
        </div>
      </div>
    </section>
  );
}
