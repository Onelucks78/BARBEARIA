import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button.tsx';
import FiltroBarbeiro from '../components/FiltroBarbeiro.tsx';
import AgendaSemanal from '../components/AgendaSemanal.tsx';
import type { Agendamento, Profissional, Servico } from '../../../types.ts';

interface AgendaTabProps {
  agendamentos: Agendamento[];
  profissionais: Profissional[];
  servicos: Servico[];
  filtroProfissional: string;
  setFiltroProfissional: React.Dispatch<React.SetStateAction<string>>;
  setSlotInicial: (slot: { data: string; horario: string } | undefined) => void;
  setIsManualBookingModalOpen: (open: boolean) => void;
  setAgendamentoDetalhe: (agendamento: Agendamento | null) => void;
}

export default function AgendaTab({
  agendamentos,
  profissionais,
  servicos,
  filtroProfissional,
  setFiltroProfissional,
  setSlotInicial,
  setIsManualBookingModalOpen,
  setAgendamentoDetalhe
}: AgendaTabProps) {
  return (
            <div className="space-y-6">
              {/* Header & Main Action */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="font-normal text-2xl text-foreground tracking-tight">Agenda de Compromissos</h2>
                    <p className="text-muted-foreground text-xs mt-1">Mude o status de agendamentos e consulte relatórios de clientes</p>
                  </div>

                  {/* Desktop Novo Agendamento Button */}
                  <Button
                    onClick={() => { setSlotInicial(undefined); setIsManualBookingModalOpen(true); }}
                    className="hidden sm:flex bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold uppercase tracking-wider px-4 py-2.5 items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Novo Agendamento
                  </Button>
                </div>

                {/* Mobile Novo Agendamento Button (Centered, Large, Prominent) */}
                <div className="sm:hidden w-full">
                  <Button
                    onClick={() => { setSlotInicial(undefined); setIsManualBookingModalOpen(true); }}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold uppercase tracking-wider py-3 flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <Plus className="w-5 h-5" /> Novo Agendamento
                  </Button>
                </div>

              </div>

              <FiltroBarbeiro
                profissionais={profissionais}
                valor={filtroProfissional}
                onChange={setFiltroProfissional}
              />

              {/*
                O sangramento de -mx-6 cancela exatamente o p-6 do <main> no mobile,
                então a grade ocupa a largura da tela sem rolagem horizontal. O recuo
                simétrico de 8px fica dentro de AgendaSemanal (px-2), o que evita que
                os cards de dia encostem nas bordas. Em md o main já usa p-8.
              */}
              <div className="-mx-6 md:mx-0">
                <AgendaSemanal
                  agendamentos={filtroProfissional ? agendamentos.filter(a => a.profissional_id === filtroProfissional) : agendamentos}
                  profissionais={profissionais}
                  servicos={servicos}
                  onSlotClick={(data, horario) => {
                    setSlotInicial({ data, horario });
                    setIsManualBookingModalOpen(true);
                  }}
                  onAgendamentoClick={(a) => setAgendamentoDetalhe(a)}
                />
              </div>
            </div>
  );
}
