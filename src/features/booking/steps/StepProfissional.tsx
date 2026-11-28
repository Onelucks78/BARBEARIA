import React from 'react';
import { motion } from 'motion/react';
import { User } from 'lucide-react';
import { Profissional } from '../../../types.ts';

interface StepProfissionalProps {
  key?: string;
  profissionais: Profissional[];
  selectedProfissional: Profissional | null;
  onSelectProfissional: (profissional: Profissional) => void;
}

// ETAPA 2 — escolha do barbeiro. Vem antes da data porque o
// horário livre depende de quem vai atender.
export default function StepProfissional({
  profissionais,
  selectedProfissional,
  onSelectProfissional
}: StepProfissionalProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-200 pb-3 mb-4">
          <p className="text-xs text-slate-500 text-left">Escolha seu barbeiro</p>
        </div>

        <div>
          {profissionais.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              Nenhum barbeiro disponível no momento.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {profissionais.map((p) => {
                const isSelected = selectedProfissional?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProfissional(p)}
                    className={`text-left p-5 rounded-md border transition-all duration-300 relative flex items-start gap-4 cursor-pointer group/card ${
                      isSelected
                        ? 'bg-primary/15 border-primary shadow-md shadow-primary/20'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    {p.avatar_url ? (
                      <img
                        src={p.avatar_url}
                        alt={p.nome}
                        className="w-14 h-14 rounded-md object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-md bg-slate-200 flex items-center justify-center shrink-0">
                        <User className="w-6 h-6 text-slate-400" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-slate-900 text-sm group-hover/card:text-primary transition-colors">
                        {p.nome}
                      </h4>
                      {p.bio && (
                        <p className="text-slate-600 text-xs mt-1.5 leading-relaxed font-light line-clamp-3">
                          {p.bio}
                        </p>
                      )}
                      <div className="mt-3 pt-3 border-t border-slate-200 text-xs uppercase tracking-wider">
                        {isSelected ? (
                          <span className="bg-primary text-primary-foreground rounded-md px-2 py-0.5 text-xs font-black">
                            ✓ Selecionado
                          </span>
                        ) : (
                          <span className="text-slate-500 group-hover/card:text-slate-700 transition text-xs font-bold">
                            Escolher
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>


    </motion.div>
  );
}
