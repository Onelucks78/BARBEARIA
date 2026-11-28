import React from 'react';
import { X } from 'lucide-react';

interface WizardHeaderProps {
  step: number;
  isMobileOpen: boolean;
  popupMode: boolean;
  onClose: () => void;
}

export default function WizardHeader({ step, isMobileOpen, popupMode, onClose }: WizardHeaderProps) {
  return (
    <>
      {/* Header Info */}
      <div className="p-4 sm:p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
        <div className="text-left">
          <h3 className="text-base sm:text-lg font-normal tracking-wide text-slate-900">Agendar Horário Online</h3>
          <p className="text-slate-500 text-xs sm:text-xs mt-0.5 sm:mt-1 leading-tight text-left">Escolha seus serviços, marque o melhor dia e defina o horário</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xs:flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full border border-primary/25 text-xs sm:text-xs uppercase tracking-wider shrink-0 font-bold">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
            {step === 6 ? 'Concluído' : `Etapa ${step} de 5`}
          </div>
          
          {/* Close Button on Mobile Full Screen or Popup Mode */}
          {(isMobileOpen || popupMode) && (
            <button
              type="button"
              onClick={onClose}
              className={`${popupMode ? '' : 'md:hidden'} w-8 h-8 rounded-md border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 transition cursor-pointer shrink-0`}
              title="Fechar agendamento"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {step < 6 && (
        <div className="w-full bg-slate-100 h-1 shrink-0">
          <div 
            className="bg-gradient-to-r from-primary to-primary/70 h-full transition-all duration-300" 
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      )}
    </>
  );
}
