import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { Servico } from '../../../types.ts';
import { formatBRL } from '../lib/format.ts';

interface WizardFooterProps {
  step: number;
  selectedServices: Servico[];
  totalDuracao: number;
  selectedDate: string;
  selectedSlot: string;
  totalPreco: number;
  submitting: boolean;
  canContinueNext: boolean;
  onBack: () => void;
  onNext: () => void;
}

export default function WizardFooter({
  step,
  selectedServices,
  totalDuracao,
  selectedDate,
  selectedSlot,
  totalPreco,
  submitting,
  canContinueNext,
  onBack,
  onNext
}: WizardFooterProps) {
  const disabled = !canContinueNext || (step === 5 && submitting);

  return (
    <div className="shrink-0 bg-slate-50 border-t border-slate-200 p-3.5 sm:px-6 sm:py-4 space-y-3 z-20 shadow-md">
      {/* Selected Services / Date / Time Summary Banner */}
      {selectedServices.length > 0 && step < 5 && (
        <div className="p-3 bg-white border border-slate-200 text-slate-800 rounded-md shadow-xs flex items-center justify-between text-xs">
          <div className="text-left font-sans truncate pr-2">
            <span className="text-slate-400 uppercase text-[10px] font-bold block">Resumo:</span>
            <span className="text-primary font-bold tracking-wide truncate">
              {selectedServices.map(s => s.nome).join(' + ')}
            </span>
            <span className="text-slate-500 font-sans text-xs ml-1 font-normal">
              ({totalDuracao}min)
            </span>
            {selectedDate && (
              <span className="text-slate-600 font-sans text-xs ml-1 font-medium border-l border-slate-200 pl-1">
                | {selectedDate.split('-').reverse().join('/')}
              </span>
            )}
            {selectedSlot && (
              <span className="text-slate-800 text-xs ml-1 font-bold border-l border-slate-200 pl-1">
                às {selectedSlot}h
              </span>
            )}
          </div>
          <div className="text-right shrink-0">
            <span className="text-primary font-extrabold text-sm">{formatBRL(totalPreco)}</span>
          </div>
        </div>
      )}

      {/* Back & Continue Buttons Row */}
      <div className="flex items-center justify-between gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={onBack}
            disabled={step === 5 && submitting}
            className="flex-1 max-w-[140px] border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs uppercase tracking-widest font-bold py-3.5 px-4 rounded-md flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar
          </button>
        )}
        <button
          type={step === 5 ? "submit" : "button"}
          form={step === 5 ? "booking-wizard-form" : undefined}
          onClick={step === 5 ? undefined : onNext}
          disabled={disabled}
          className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-black disabled:opacity-40 disabled:cursor-not-allowed text-xs uppercase tracking-widest font-black py-3.5 px-5 rounded-md flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition duration-200 active:scale-95"
        >
          {step === 5 ? (
            submitting ? 'Reservando...' : <>Confirmar & Agendar <CheckCircle className="w-3.5 h-3.5 text-black" /></>
          ) : (
            <>Continuar <ArrowRight className="w-3.5 h-3.5 text-black" /></>
          )}
        </button>
      </div>
    </div>
  );
}
