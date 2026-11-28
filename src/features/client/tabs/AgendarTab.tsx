import React from 'react';
import { Servico } from '../../../types.ts';
import BookingWizard from '../../booking/BookingWizard.tsx';

interface AgendarTabProps {
  services: Servico[];
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
    observacoes?: string;
  };
  onProfileUpdate: (client: any) => void;
  onBookingSuccess: () => void;
}

export default function AgendarTab({
  services,
  loggedClient,
  onProfileUpdate,
  onBookingSuccess
}: AgendarTabProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Reservar Horário</h2>
        <p className="text-muted-foreground text-xs mt-1 uppercase tracking-wider">Escolha o serviço, o barbeiro e o melhor horário. Como assinante, seus agendamentos elegíveis dentro do plano têm valor zerado.</p>
      </div>
      <div className="bg-card/80 p-6 rounded-2xl border border-border/80 shadow-sm">
        <BookingWizard
          services={services}
          onBookingSuccess={onBookingSuccess}
          loggedClient={loggedClient}
          onClientLogin={onProfileUpdate}
        />
      </div>
    </div>
  );
}
