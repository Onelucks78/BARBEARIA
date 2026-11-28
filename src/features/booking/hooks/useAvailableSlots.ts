import { useEffect, useState } from 'react';
import { Profissional, Servico } from '../../../types.ts';

export interface SlotState {
  horario: string;
  disponivel: boolean;
  motivo?: 'ocupado' | 'intervalo' | 'bloqueado';
}

interface UseAvailableSlotsParams {
  selectedServices: Servico[];
  selectedDate: string;
  selectedProfissional: Profissional | null;
  setSelectedSlot: (slot: string) => void;
  setErrorMsg: (message: string) => void;
}

/**
 * Busca os horários livres on-the-fly quando data, serviços ou barbeiro mudam.
 */
export function useAvailableSlots({
  selectedServices,
  selectedDate,
  selectedProfissional,
  setSelectedSlot,
  setErrorMsg
}: UseAvailableSlotsParams) {
  const [availableSlots, setAvailableSlots] = useState<SlotState[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    if (selectedServices.length > 0 && selectedDate && selectedProfissional) {
      // Trocar de data rápido dispara várias buscas: só a última pode escrever
      // no estado. O abort do cleanup impede que uma resposta antiga chegue
      // depois e ofereça horários de outra data.
      const controller = new AbortController();
      setLoadingSlots(true);
      setErrorMsg('');
      const servicesIdParam = selectedServices.map(s => s.id).join(',');
      fetch(`/api/horarios-livres?data=${selectedDate}&servico_id=${servicesIdParam}&profissional_id=${selectedProfissional.id}&all=true`, {
        signal: controller.signal
      })
        .then((res) => {
          if (!res.ok) throw new Error('Falha ao buscar horários.');
          return res.json();
        })
        .then((data) => {
          if (controller.signal.aborted) return;
          setAvailableSlots(data);
          setSelectedSlot(''); // reset slot
        })
        .catch((err) => {
          if (controller.signal.aborted) return;
          console.error(err);
          setErrorMsg('Não foi possível carregar os horários para esta data.');
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingSlots(false);
        });

      return () => controller.abort();
    }
  }, [selectedServices, selectedDate, selectedProfissional]);

  return { availableSlots, loadingSlots };
}
