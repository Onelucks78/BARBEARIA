import { useEffect, useState } from 'react';
import { authedFetch } from '../../../lib/supabase.ts';

interface LoggedClient {
  nome: string;
  email: string;
  telefone: string;
  foto_url?: string;
  observacoes?: string;
}

/**
 * Lista de agendamentos do cliente logado e cancelamento de uma reserva.
 */
export function useClientBookings(loggedClient: LoggedClient) {
  const [clientBookings, setClientBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const q = new URLSearchParams();
      if (loggedClient.email) q.append('email', loggedClient.email);
      if (loggedClient.telefone) q.append('telefone', loggedClient.telefone.replace(/\D/g, ''));
      const res = await authedFetch(`/api/agendamentos/cliente?${q.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setClientBookings(data);
      } else {
        console.error('Erro ao buscar agendamentos:', res.status);
        setClientBookings([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [loggedClient.email, loggedClient.telefone]);

  const handleCancelBooking = async (id: string) => {
    if (!confirm('Deseja realmente cancelar este agendamento?')) return;
    try {
      const res = await authedFetch(`/api/agendamentos/${encodeURIComponent(id)}/cancelar`, {
        method: 'POST'
      });
      if (res.ok) {
        fetchBookings();
      } else {
        const data = await res.json().catch(() => ({} as any));
        alert(data?.error || 'Erro ao cancelar agendamento.');
      }
    } catch (e) {
      console.error(e);
      alert('Erro de rede ao cancelar.');
    }
  };

  return { clientBookings, loadingBookings, fetchBookings, handleCancelBooking };
}
