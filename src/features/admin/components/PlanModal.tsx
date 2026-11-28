import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles } from 'lucide-react';
import type { PlanStats } from '../adminTypes.ts';

interface PlanModalProps {
  isPlanModalOpen: boolean;
  setIsPlanModalOpen: (open: boolean) => void;
  planStats: PlanStats;
}

export default function PlanModal({ isPlanModalOpen, setIsPlanModalOpen, planStats }: PlanModalProps) {
  return (
    <AnimatePresence>
      {isPlanModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPlanModalOpen(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-card border border-border rounded-sm w-full max-w-md p-6 overflow-hidden shadow-2xl z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-sm bg-primary/10 flex items-center justify-center text-primary">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-normal text-base text-foreground tracking-wide">Status da Assinatura</h3>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider -mt-0.5">Plano Ativo: Profissional 30 Dias</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="p-1.5 text-muted-foreground hover:text-foreground border border-border hover:bg-accent rounded-sm transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="space-y-6">
                {/* Giant Progress representation */}
                <div className="bg-background border border-border p-4 rounded-sm space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-muted-foreground">Tempo Decorrido</span>
                    <span className="text-sm font-bold text-primary">{planStats.elapsedDays} de {planStats.totalDays} dias</span>
                  </div>

                  {/* Main Progress Bar */}
                  <div className="w-full bg-card h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-primary/60 to-primary h-full rounded-full transition-all duration-500"
                      style={{ width: `${planStats.percent}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>Início do Ciclo: {planStats.cycleStart}</span>
                    <span>Próximo Fechamento: {planStats.cycleEnd}</span>
                  </div>
                </div>

                {/* Progress Detail Info */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-background border border-border/60 p-3 rounded-sm space-y-1">
                    <span className="text-xs uppercase text-muted-foreground font-bold block">Uso Consumido</span>
                    <span className="text-base font-bold text-primary">{planStats.percent}%</span>
                    <span className="text-xs text-muted-foreground block ">{planStats.elapsedDays} dias decorridos</span>
                  </div>

                  <div className="bg-background border border-border/60 p-3 rounded-sm space-y-1">
                    <span className="text-xs uppercase text-muted-foreground font-bold block">Dias Restantes</span>
                    <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">{planStats.remainingDays} d</span>
                    <span className="text-xs text-muted-foreground block ">Até o fechamento</span>
                  </div>
                </div>

                {/* Feature checklist */}
                <div className="space-y-2.5 text-xs text-muted-foreground border-t border-border pt-5">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider block mb-1">Recursos Ativos no seu Plano</span>
                  
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Agenda Completa e Fichas Ilimitadas</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Balanço e Fluxo de Caixa Avançados</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Configuração Dinâmica de Escala & Horários</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Controle de Estoque & Cosméticos à Venda</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="mt-8 pt-4 border-t border-border flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="px-4 py-2 bg-card hover:bg-accent border border-border hover:border-primary/40 text-muted-foreground rounded-sm text-xs font-bold transition uppercase tracking-wider cursor-pointer font-sans"
                >
                  Voltar ao Painel
                </button>
              </div>
            </motion.div>
          </div>
      )}
    </AnimatePresence>
  );
}
