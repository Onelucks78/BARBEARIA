import { useEffect, useState } from 'react';
import { Profissional, Servico } from '../../../types.ts';
import { getServicePrice, isVipClient, clientPlanKey } from '../lib/planPricing.ts';

type LoggedClient = {
  nome: string;
  email: string;
  telefone: string;
  foto_url?: string;
  observacoes?: string;
} | null;

interface UseBookingDraftParams {
  loggedClient: LoggedClient;
  preselectedService: Servico | null;
  profissionais: Profissional[];
}

/**
 * Estado do rascunho de reserva: passos, serviços escolhidos, barbeiro, data,
 * horário e dados do cliente. Preços de plano são apenas prévia visual.
 */
export function useBookingDraft({
  loggedClient,
  preselectedService,
  profissionais
}: UseBookingDraftParams) {
  const isVip = isVipClient(loggedClient);
  const clientPlan = clientPlanKey(loggedClient);

  const [step, setStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<Servico[]>([]);
  const [selectedProfissional, setSelectedProfissional] = useState<Profissional | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [nomeCliente, setNomeCliente] = useState('');
  const [telefoneCliente, setTelefoneCliente] = useState('');
  const [observacao, setObservacao] = useState('');
  const [successBooking, setSuccessBooking] = useState<any>(null);

  // Set default date to today
  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  // Com um barbeiro só, mantém a escolha automática.
  useEffect(() => {
    if (profissionais.length === 1) setSelectedProfissional(profissionais[0]);
  }, [profissionais]);

  // Prefill name & phone from Google account profile in step 4
  useEffect(() => {
    if (loggedClient) {
      setNomeCliente(loggedClient.nome || '');
      setTelefoneCliente(loggedClient.telefone || '');
    }
  }, [loggedClient]);

  // Auto-select preselectedService
  useEffect(() => {
    if (preselectedService) {
      setSelectedServices([preselectedService]);
      setStep(1);
    }
  }, [preselectedService]);

  const handleToggleService = (s: Servico) => {
    setSelectedServices(prev => {
      const exists = prev.some(item => item.id === s.id);
      if (exists) {
        return prev.filter(item => item.id !== s.id);
      } else {
        return [...prev, s];
      }
    });
    setSelectedSlot('');
  };

  const resetWizard = () => {
    setStep(1);
    setSelectedServices([]);
    // com um barbeiro só, mantém a escolha automática
    setSelectedProfissional(profissionais.length === 1 ? profissionais[0] : null);
    setSelectedSlot('');
    setNomeCliente('');
    setTelefoneCliente('');
    setObservacao('');
    setSuccessBooking(null);
  };

  const totalPreco = selectedServices.reduce((sum, s) => sum + getServicePrice(s, isVip, clientPlan), 0);
  const totalDuracao = selectedServices.reduce((sum, s) => sum + s.duracao_minutos, 0);

  return {
    step,
    setStep,
    selectedServices,
    setSelectedServices,
    handleToggleService,
    selectedProfissional,
    setSelectedProfissional,
    selectedDate,
    setSelectedDate,
    selectedSlot,
    setSelectedSlot,
    nomeCliente,
    setNomeCliente,
    telefoneCliente,
    setTelefoneCliente,
    observacao,
    setObservacao,
    successBooking,
    setSuccessBooking,
    resetWizard,
    totalPreco,
    totalDuracao,
    getServicePrice: (s: Servico) => getServicePrice(s, isVip, clientPlan)
  };
}
