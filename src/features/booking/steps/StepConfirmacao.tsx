import React from 'react';
import { motion } from 'motion/react';
import { Phone, User } from 'lucide-react';
import { Profissional, Servico } from '../../../types.ts';
import { formatBRL } from '../lib/format.ts';

interface StepConfirmacaoProps {
  key?: string;
  nomeCliente: string;
  onNomeClienteChange: (value: string) => void;
  telefoneCliente: string;
  onTelefoneClienteChange: (value: string) => void;
  observacao: string;
  onObservacaoChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  selectedServices: Servico[];
  totalDuracao: number;
  selectedProfissional: Profissional | null;
  selectedDate: string;
  selectedSlot: string;
  totalPreco: number;
}

export default function StepConfirmacao({
  nomeCliente,
  onNomeClienteChange,
  telefoneCliente,
  onTelefoneClienteChange,
  observacao,
  onObservacaoChange,
  onSubmit,
  selectedServices,
  totalDuracao,
  selectedProfissional,
  selectedDate,
  selectedSlot,
  totalPreco
}: StepConfirmacaoProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <form id="booking-wizard-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <p className="text-xs text-slate-500 mb-3 text-left">Preencha seus dados</p>
          
          <div className="space-y-3.5">
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              <input
                type="text"
                placeholder="Nome Completo"
                required
                value={nomeCliente}
                onChange={(e) => onNomeClienteChange(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 bg-white border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary text-slate-900 placeholder:text-slate-400 transition"
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              <input
                type="tel"
                placeholder="Telefone / Celular (Ex: 11 98765-4321)"
                required
                value={telefoneCliente}
                onChange={(e) => onTelefoneClienteChange(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 bg-white border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary text-slate-900 placeholder:text-slate-400 transition"
              />
            </div>

            <div>
              <textarea
                placeholder="Observações ou solicitações especiais (opcional)"
                rows={2}
                value={observacao}
                onChange={(e) => onObservacaoChange(e.target.value)}
                className="w-full p-3.5 bg-white border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary text-slate-900 placeholder:text-slate-400 transition"
              />
            </div>
          </div>
        </div>

        {/* Booking Summary Box */}
        <div className="bg-slate-50 p-5 rounded-md border border-slate-200 text-xs space-y-3.5 shadow-md">
          <h5 className="font-bold text-primary text-xs tracking-widest uppercase">Resumo da Reserva:</h5>
          <div className="grid grid-cols-2 gap-y-2.5 text-slate-500">
            <div>Serviços Selecionados:</div>
            <div className="font-semibold text-right text-slate-900">{selectedServices.map(s => s.nome).join(' + ')}</div>
            
            <div>Duração Total:</div>
            <div className="font-semibold text-right text-slate-900">{totalDuracao} minutos</div>

            <div>Barbeiro:</div>
            <div className="font-semibold text-right text-slate-900">{selectedProfissional?.nome ?? '—'}</div>

            <div>Data:</div>
            <div className="font-semibold text-right text-slate-900">{selectedDate.split('-').reverse().join('/')}</div>

            <div>Horário:</div>
            <div className="font-semibold text-right text-primary text-sm">{selectedSlot}h</div>

            <div className="pt-2.5 border-t border-slate-200 font-bold text-primary uppercase tracking-wider text-xs">Preço Total:</div>
            <div className="pt-2.5 border-t border-slate-200 text-right font-bold text-primary text-lg text-gold-glow">
              {formatBRL(totalPreco)}
            </div>
          </div>
        </div>



      </form>
    </motion.div>
  );
}
