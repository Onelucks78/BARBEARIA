import { useCallback, useState } from 'react';
import type { Agendamento, Cliente } from '../../../types.ts';
import { adminApi } from '../api.ts';

interface UseAgendaDataOptions {
  filtroProfissional: string;
  clientes: Cliente[];
  setSuccessMsg: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  setAgendamentoDetalhe: (agendamento: Agendamento | null) => void;
}

export interface AgendaData {
  agendamentos: Agendamento[];
  fetchAgendamentos: () => void;
  handleUpdateBookingStatus: (bookingId: string, status: any) => Promise<void>;
  handleDeleteBooking: (bookingId: string) => Promise<void>;
  handleLinkClientToBooking: (bookingId: string, clienteId: string) => Promise<void>;
}

/**
 * Lista de agendamentos usada pela Agenda e pelo Balanço. O realtime e o
 * polling ficam no shell, que decide quando recarregar.
 */
export function useAgendaData({
  filtroProfissional,
  clientes,
  setSuccessMsg,
  setErrorMsg,
  setAgendamentoDetalhe
}: UseAgendaDataOptions): AgendaData {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);

  const fetchAgendamentos = useCallback(() => {
    adminApi.agendamentos(filtroProfissional)
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setAgendamentos(data))
      .catch(err => console.error('Agendamentos:', err));
  }, [filtroProfissional]);

  // Operations: Update Appointment Status
  const handleUpdateBookingStatus = async (bookingId: string, status: any) => {
    try {
      const res = await adminApi.request(`/api/admin/agendamentos/${encodeURIComponent(bookingId)}`, {
        method: 'PATCH',

        body: { status }
      });
      if (!res.ok) throw new Error('Falha ao atualizar estado.');
      setSuccessMsg('O status do agendamento foi modificado com sucesso.');
      fetchAgendamentos();
    } catch (e: any) {
      setErrorMsg(e.message);
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    if (!window.confirm('Excluir este agendamento?')) return;
    try {
      const res = await adminApi.request(`/api/admin/agendamentos/${encodeURIComponent(bookingId)}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Falha ao excluir agendamento.');
      setSuccessMsg('Agendamento excluído.');
      setAgendamentoDetalhe(null);
      fetchAgendamentos();
    } catch (e: any) {
      setErrorMsg(e.message);
    }
  };

  // Link pre-registered client
  const handleLinkClientToBooking = async (bookingId: string, clienteId: string) => {
    if (!clienteId) return;
    try {
      const chosenClient = clientes.find(c => c.id === clienteId);
      const res = await adminApi.request(`/api/admin/agendamentos/${encodeURIComponent(bookingId)}`, {
        method: 'PATCH',
        body: {
          cliente_id: clienteId,
          nome_cliente: chosenClient?.nome
        }
      });
      if (!res.ok) throw new Error('Falha ao vincular cliente.');
      setSuccessMsg('Cliente vinculado de forma definitiva.');
      fetchAgendamentos();
    } catch (e: any) {
      setErrorMsg(e.message);
    }
  };

  return {
    agendamentos,
    fetchAgendamentos,
    handleUpdateBookingStatus,
    handleDeleteBooking,
    handleLinkClientToBooking
  };
}
