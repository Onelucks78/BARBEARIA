import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { chaveDoWallClock, dataDoWallClock, horaDoWallClock } from '../../../lib/data-local.ts';
import { chaveAgoraWallClock } from '../lib/agora.ts';
import { ClientTab } from '../components/MobileNavDrawer.tsx';

interface AgendamentosTabProps {
  loadingBookings: boolean;
  clientBookings: any[];
  onCancelBooking: (id: string) => void;
  onSelectTab: (tab: ClientTab) => void;
}

export default function AgendamentosTab({
  loadingBookings,
  clientBookings,
  onCancelBooking,
  onSelectTab
}: AgendamentosTabProps) {
  // `inicio_em` é wall-clock (10:00 local gravado como 10:00Z): comparar por
  // chave literal e formatar pela string, não por `new Date(...)`.
  const agoraChave = chaveAgoraWallClock();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Meus Agendamentos</h2>
        <p className="text-muted-foreground text-xs mt-1 uppercase tracking-wider">Histórico de horários reservados na barbearia</p>
      </div>

      {loadingBookings ? (
        <div className="text-center py-12 text-muted-foreground text-xs uppercase">Carregando seus horários...</div>
      ) : clientBookings.length === 0 ? (
        <div className="bg-card/80 p-8 text-center border border-border/80 rounded-2xl space-y-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Clock className="w-6 h-6 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-foreground text-sm font-bold">Você ainda não tem nenhum horário agendado.</p>
            <p className="text-muted-foreground text-xs">Marque seu primeiro corte agora — leva menos de 1 minuto.</p>
          </div>
          <button
            onClick={() => onSelectTab('agendar')}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl shadow-md hover:scale-105 transition-all duration-300 cursor-pointer text-gold-glow"
          >
            <Calendar className="w-4 h-4" /> Agendar Horário
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {clientBookings.map((b: any) => {
            const isFuture = chaveDoWallClock(b.inicio_em) >= agoraChave;
            return (
              <div key={b.id} className="bg-card/80 p-5 rounded-2xl border border-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm hover:shadow-md transition">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-md border border-primary/20 uppercase">
                    Código {b.id}
                  </span>
                  <h4 className="text-sm font-bold text-foreground pt-1">
                    {dataDoWallClock(b.inicio_em)} às {horaDoWallClock(b.inicio_em)}h
                  </h4>
                  <p className="text-xs text-muted-foreground font-light">
                    Valor Cobrado: {b.preco_cobrado === 0 ? <span className="text-primary font-bold">Incluso no Plano</span> : `R$ ${Number(b.preco_cobrado).toFixed(2)}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs uppercase tracking-wider px-2.5 py-0.5 rounded-full font-bold border ${
                    b.status === 'cancelado' 
                      ? 'bg-red-500/10 text-red-500 border-red-500/30' 
                      : b.status === 'concluido' 
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' 
                        : 'bg-primary/10 text-primary border-primary/30'
                  }`}>
                    {b.status}
                  </span>
                  {isFuture && b.status !== 'cancelado' && (
                    <button onClick={() => onCancelBooking(b.id)} className="text-red-500 hover:text-red-600 text-xs uppercase font-bold py-1.5 px-3 border border-red-500/30 rounded-xl hover:bg-red-500/10 transition cursor-pointer">
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
