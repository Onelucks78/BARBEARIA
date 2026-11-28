import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Printer } from 'lucide-react';
import { Profissional, Servico } from '../../../types.ts';
import { formatBRL } from '../lib/format.ts';

interface StepSucessoProps {
  key?: string;
  successBooking: any;
  nomeCliente: string;
  selectedProfissional: Profissional | null;
  selectedServices: Servico[];
  selectedDate: string;
  selectedSlot: string;
  totalDuracao: number;
  totalPreco: number;
  onPrint: () => void;
  onVerAgendamentos: () => void;
  onNovoAgendamento: () => void;
}

export default function StepSucesso({
  successBooking,
  nomeCliente,
  selectedProfissional,
  selectedServices,
  selectedDate,
  selectedSlot,
  totalDuracao,
  totalPreco,
  onPrint,
  onVerAgendamentos,
  onNovoAgendamento
}: StepSucessoProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-6 space-y-5 animate-fade-in"
    >
      <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/30 rounded-md flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto border border-emerald-200 dark:border-emerald-900/50 shadow-lg animate-bounce">
        <CheckCircle className="w-6 h-6" />
      </div>
      
      <div className="space-y-1.5">
        <h4 className="text-xl font-normal text-slate-900 tracking-wide text-gold-glow">Agendamento Confirmado!</h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Perfeito, {nomeCliente}! Seu compromisso com o barbeiro foi agendado de forma definitiva no sistema.
        </p>
      </div>

      <div className="bg-slate-50 border border-slate-200 p-5 rounded-lg max-w-sm mx-auto text-xs space-y-2.5 text-left shadow-md">
        <div className="text-xs uppercase tracking-widest text-primary font-bold mb-1.5">Detalhes do Voucher:</div>
        <div className="flex justify-between border-b border-slate-200/40 pb-1.5"><span className="text-slate-500">Código:</span> <span className="font-bold text-primary">{successBooking.codigo || successBooking.id}</span></div>
        <div className="flex justify-between border-b border-slate-200/40 pb-1.5"><span className="text-slate-500">Cliente:</span> <span className="font-semibold text-slate-900">{nomeCliente}</span></div>
        <div className="flex justify-between border-b border-slate-200/40 pb-1.5"><span className="text-slate-500">Profissional:</span> <span className="font-semibold text-slate-900">{selectedProfissional?.nome ?? '—'}</span></div>
        <div className="flex justify-between border-b border-slate-200/40 pb-1.5"><span className="text-slate-500">Serviços:</span> <span className="font-semibold text-slate-900 text-right max-w-[170px] break-words">{selectedServices.map(s => s.nome).join(' + ')}</span></div>
        <div className="flex justify-between border-b border-slate-200/40 pb-1.5"><span className="text-slate-500">Quando:</span> <span className="font-bold text-primary">{selectedDate.split('-').reverse().join('/')} às {selectedSlot}h</span></div>
        <div className="flex justify-between pb-0.5"><span className="text-slate-500">Duração Total:</span> <span className="font-semibold text-slate-900">{totalDuracao} minutos</span></div>
        <div className="flex justify-between border-t border-slate-200 pt-2 font-bold"><span className="text-slate-500 text-xs">Valor fixado total:</span> <span className="font-bold text-primary text-base text-gold-glow">{formatBRL(totalPreco)}</span></div>
      </div>

      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPrint}
          className="w-full sm:w-auto bg-background hover:bg-background text-primary border border-slate-200 hover:border-slate-200 text-xs uppercase tracking-wider font-bold px-6 py-3.5 rounded-md transition duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-md"
        >
          <Printer className="w-4 h-4 text-primary" /> Imprimir PDF
        </button>
        <button
          type="button"
          onClick={onVerAgendamentos}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white text-xs uppercase tracking-widest font-bold px-6 py-3.5 rounded-md transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-900/20"
        >
          <CheckCircle className="w-4 h-4" /> Ver meus agendamentos
        </button>
        <button
          type="button"
          onClick={onNovoAgendamento}
          className="w-full sm:w-auto bg-gradient-to-r from-primary to-primary/70 hover:from-primary/80 hover:to-primary text-black text-xs uppercase tracking-widest font-black px-6 py-3.5 rounded-md transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-primary/10 hover:scale-105 active:scale-95"
        >
          Novo Agendamento
        </button>
      </div>
    </motion.div>
  );
}
