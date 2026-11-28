import React from 'react';
import { motion } from 'motion/react';
import { SlotState } from '../hooks/useAvailableSlots.ts';

interface StepHorarioProps {
  key?: string;
  loadingSlots: boolean;
  availableSlots: SlotState[];
  selectedSlot: string;
  onSelectSlot: (slot: string) => void;
}

export default function StepHorario({
  loadingSlots,
  availableSlots,
  selectedSlot,
  onSelectSlot
}: StepHorarioProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <div>
        <p className="text-xs text-slate-500 mb-3 text-left">Selecione o seu horário</p>

        {loadingSlots ? (
          <div className="py-12 text-center space-y-3 bg-slate-50 rounded-sm border border-slate-200">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Buscando horários livres com o barbeiro...</p>
          </div>
        ) : availableSlots.length === 0 ? (
          <div className="py-8 bg-slate-100 border border-border/80 p-5 rounded-sm text-center">
            <p className="text-xs text-primary leading-relaxed">
              Lamentamos, mas não há horários de expediente livres para esta data. <br />
              Isso pode ocorrer devido ao domingo de folga, bloqueios (férias, cursos) ou agenda cheia desse dia.
            </p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-3">Dica: Tente escolher outro dia ou fale conosco.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {availableSlots.map((slotObj) => {
                const isSelected = selectedSlot === slotObj.horario;
                const isFree = slotObj.disponivel;
                
                return (
                  <button
                    key={slotObj.horario}
                    type="button"
                    disabled={!isFree}
                    onClick={() => {
                      if (isFree) {
                        onSelectSlot(slotObj.horario);
                      }
                    }}
                    className={`py-3 px-2.5 rounded-md border text-xs font-sans font-bold transition-all duration-200 relative flex flex-col items-center justify-center cursor-pointer ${
                      isSelected
                        ? 'bg-primary/15 border-primary shadow-md shadow-primary/20 scale-[1.04] z-10'
                        : isFree
                          ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                          : slotObj.motivo === 'ocupado'
                            ? 'bg-red-100 dark:bg-red-950/5 text-muted-foreground border-red-200 dark:border-red-950/15 line-through cursor-not-allowed opacity-40'
                            : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-30'
                    }`}
                  >
                    <span className="font-semibold">{slotObj.horario}</span>
                    {!isFree && (
                      <span className="text-xs tracking-tight uppercase font-sans mt-0.5 opacity-80 block truncate text-muted-foreground">
                        {slotObj.motivo === 'ocupado' ? 'Reservado' : slotObj.motivo === 'intervalo' ? 'Intervalo' : 'Bloqueado'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>


          </div>
        )}
      </div>



    </motion.div>
  );
}
