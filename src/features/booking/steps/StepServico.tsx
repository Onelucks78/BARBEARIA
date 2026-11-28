import React from 'react';
import { motion } from 'motion/react';
import { Clock, Scissors } from 'lucide-react';
import { Servico } from '../../../types.ts';
import { formatBRL } from '../lib/format.ts';

interface StepServicoProps {
  key?: string;
  services: Servico[];
  selectedServices: Servico[];
  onToggleService: (service: Servico) => void;
  getServicePrice: (service: Servico) => number;
}

export default function StepServico({
  services,
  selectedServices,
  onToggleService,
  getServicePrice
}: StepServicoProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-200 pb-3 mb-4">
          <p className="text-xs text-slate-500 text-left">Selecione seu corte</p>
        </div>
        
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(Array.isArray(services) ? services : []).map((s) => {
              const isSelected = selectedServices.some(item => item.id === s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onToggleService(s)}
                  className={`text-left p-5 rounded-md border transition-all duration-300 relative flex flex-col justify-between cursor-pointer group/card ${
                    isSelected 
                      ? 'bg-primary/15 border-primary shadow-md shadow-primary/20' 
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="w-full">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2 group-hover/card:text-primary transition-colors">
                        <Scissors className="w-3.5 h-3.5 text-primary shrink-0" />
                        {s.nome}
                      </h4>
                      <span className="text-xs font-bold text-primary text-gold-glow">
                        {getServicePrice(s) === 0 ? (
                          <span className="text-xs uppercase bg-primary/10 text-primary border border-primary/30 px-2 py-0.5 rounded-sm font-bold tracking-wider animate-pulse">Grátis (VIP)</span>
                        ) : (
                          formatBRL(s.preco)
                        )}
                      </span>
                    </div>
                    <p className="text-slate-600 text-xs mt-1.5 leading-relaxed font-light">
                      {s.descricao}
                    </p>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 w-full">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {s.duracao_minutos} minutos
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isSelected ? (
                        <span className="bg-primary text-primary-foreground rounded-md px-2 py-0.5 text-xs font-black flex items-center gap-0.5">
                          ✓ Selecionado
                        </span>
                      ) : (
                        <span className="text-slate-500 group-hover/card:text-slate-700 transition text-xs font-bold">
                          + Adicionar
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>


    </motion.div>
  );
}
