import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Calendar } from 'lucide-react';
import { Servico } from '../../types.ts';
import ClientAuthModal from '../../components/ClientAuthModal.tsx';
import { signInWithGoogle } from '../../lib/useAdminSession.ts';
import { authedFetch } from '../../lib/supabase.ts';
import WizardHeader from './components/WizardHeader.tsx';
import WizardFooter from './components/WizardFooter.tsx';
import GoogleLoginPopup from './components/GoogleLoginPopup.tsx';
import StepServico from './steps/StepServico.tsx';
import StepProfissional from './steps/StepProfissional.tsx';
import StepDataHora from './steps/StepDataHora.tsx';
import StepHorario from './steps/StepHorario.tsx';
import StepConfirmacao from './steps/StepConfirmacao.tsx';
import StepSucesso from './steps/StepSucesso.tsx';
import { useProfissionais } from './hooks/useProfissionais.ts';
import { useBookingDraft } from './hooks/useBookingDraft.ts';
import { useAvailableSlots } from './hooks/useAvailableSlots.ts';
import { useCalendar } from './hooks/useCalendar.ts';
import { useWizardChrome } from './hooks/useWizardChrome.ts';
import { printVoucher } from './lib/printVoucher.ts';

interface BookingWizardProps {
  services: Servico[];
  onBookingSuccess: () => void;
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
    observacoes?: string;
  } | null;
  onClientLogin: (client: any) => void;
  popupMode?: boolean;
  onClosePopup?: () => void;
  preselectedService?: Servico | null;
}

export default function BookingWizard({ 
  services, 
  onBookingSuccess,
  loggedClient,
  onClientLogin,
  popupMode = false,
  onClosePopup,
  preselectedService = null
}: BookingWizardProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Google authentication states
  const [showGoogleLoginPopup, setShowGoogleLoginPopup] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showTelefoneAuth, setShowTelefoneAuth] = useState(false);

  const { profissionais } = useProfissionais();

  const draft = useBookingDraft({
    loggedClient,
    preselectedService,
    profissionais
  });

  const {
    step,
    setStep,
    selectedServices,
    handleToggleService,
    selectedProfissional,
    setSelectedProfissional,
    selectedDate,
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
    getServicePrice
  } = draft;

  const { availableSlots, loadingSlots } = useAvailableSlots({
    selectedServices,
    selectedDate,
    selectedProfissional,
    setSelectedSlot,
    setErrorMsg
  });

  const calendar = useCalendar(selectedDate, draft.setSelectedDate);

  const { isMobileOpen, setIsMobileOpen, contentRef } = useWizardChrome({
    popupMode,
    services,
    step,
    setSelectedServices: draft.setSelectedServices,
    setStep
  });

  const handleCloseMobileWizard = () => {
    setIsMobileOpen(false);
    if (popupMode && onClosePopup) {
      resetWizard();
      onClosePopup();
      return;
    }
    if (window.location.hash === '#agendar-sessao' || window.location.hash === '#agendar-sessao-teaser') {
      window.history.pushState("", document.title, window.location.pathname + window.location.search);
    }
  };

  const handleNextStep = () => {
    if (step === 1 && selectedServices.length === 0) {
      setErrorMsg('Por favor, selecione pelo menos um serviço para continuar.');
      return;
    }
    if (step === 2 && !selectedProfissional) {
      setErrorMsg('Por favor, escolha com qual barbeiro você quer ser atendido.');
      return;
    }
    if (step === 3 && !selectedDate) {
      setErrorMsg('Por favor, selecione uma data válida.');
      return;
    }
    if (step === 4 && !selectedSlot) {
      setErrorMsg('Por favor, selecione um horário disponível.');
      return;
    }
    
    setErrorMsg('');
    setStep((prev) => prev + 1);
  };

  const handleBackStep = () => {
    setErrorMsg('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const submitBooking = async (email?: string) => {
    setSubmitting(true);
    setErrorMsg('');

    try {
      const servicesIdParam = selectedServices.map(s => s.id).join(',');
      // authedFetch injeta o JWT da sessão: o servidor resolve o cliente pelo
      // token e aplica o preço do plano. Sem sessão, se comporta como fetch.
      const response = await authedFetch('/api/agendamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          servico_id: servicesIdParam,
          profissional_id: selectedProfissional?.id,
          data: selectedDate,
          horario: selectedSlot,
          nome_cliente: nomeCliente,
          telefone_cliente: telefoneCliente,
          observacao,
          cliente_email: email || undefined
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Não foi possível confirmar o agendamento.');
      }

      setSuccessBooking(resData);
      setStep(6);
      try { window.dispatchEvent(new CustomEvent('agendamento-criado')); } catch {}
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro inesperado na reserva.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeCliente || !telefoneCliente) {
      setErrorMsg('Nome e telefone são campos fundamentais para o agendamento.');
      return;
    }

    if (loggedClient) {
      await submitBooking(loggedClient.email);
      return;
    }

    const servicesIdParam = selectedServices.map(s => s.id).join(',');
    localStorage.setItem('pending_booking', JSON.stringify({
      servico_id: servicesIdParam,
      profissional_id: selectedProfissional?.id,
      profissionalNome: selectedProfissional?.nome,
      data: selectedDate,
      horario: selectedSlot,
      nome_cliente: nomeCliente,
      telefone_cliente: telefoneCliente,
      observacao,
      servicesNames: selectedServices.map(s => s.nome),
      totalPreco,
      totalDuracao
    }));
    setShowGoogleLoginPopup(true);
  };

  const handlePrintPDF = () => {
    if (!successBooking) return;
    printVoucher({
      voucherCode: successBooking.id,
      nomeCliente,
      profissionalNome: selectedProfissional?.nome ?? '-',
      servicesNames: selectedServices.map(s => s.nome).join(' + '),
      dataLabel: selectedDate.split('-').reverse().join('/'),
      horario: selectedSlot,
      totalDuracao,
      totalPreco
    });
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setErrorMsg(error.message || 'Falha no login com Google.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro no login.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const canContinueNext =
    !(step === 1 && selectedServices.length === 0) &&
    !(step === 2 && !selectedProfissional) &&
    !(step === 3 && !selectedDate) &&
    !(step === 4 && !selectedSlot);

  return (
    <>
      {/* 1. TEASER BANNER FOR MOBILE ONLY when wizard is closed - skip in popup mode */}
      {!popupMode && !isMobileOpen && (
        <div className="md:hidden text-center max-w-sm mx-auto px-4" id="agendar-sessao-teaser">
          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            className="w-full bg-primary hover:bg-primary/80 text-black text-xs font-bold uppercase tracking-widest py-4 rounded-sm shadow-xl cursor-pointer flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Calendar className="w-4 h-4 text-black animate-pulse" /> Iniciar Agendamento Online
          </button>
        </div>
      )}

      {/* 2. THE MAIN WIZARD CONTAINER */}
      <div
        id="agendar-sessao"
        style={{ scrollMarginTop: '120px' }}
        className={`text-slate-900 transition-all duration-300 bg-white border border-primary/20 md:rounded-xl md:shadow-2xl md:overflow-hidden ${
          popupMode
            ? 'flex flex-col h-full w-full overflow-hidden rounded-xl'
            : isMobileOpen
              ? 'max-md:fixed max-md:inset-0 max-md:z-[100] max-md:bg-white max-md:flex max-md:flex-col md:relative md:inset-auto md:z-0 md:flex md:flex-col md:h-auto md:w-full'
              : 'max-md:hidden md:flex flex-col md:relative md:inset-auto md:z-0 md:w-full'
        }`}
      >
        <WizardHeader
          step={step}
          isMobileOpen={isMobileOpen}
          popupMode={popupMode}
          onClose={handleCloseMobileWizard}
        />

        <div 
          ref={contentRef}
          className="flex-1 overflow-y-auto overscroll-contain p-4 xs:p-5 sm:p-6 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent space-y-4"
        >
        {errorMsg && (
          <div className="mb-4 p-3.5 bg-red-100 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-sm text-xs flex items-center gap-2">
            <span className="font-bold uppercase text-xs tracking-wider bg-red-100 dark:bg-red-900/30 px-1 py-0.5 rounded-sm">Aviso:</span> {errorMsg}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <StepServico
              key="step1"
              services={services}
              selectedServices={selectedServices}
              onToggleService={(s) => {
                handleToggleService(s);
                setErrorMsg('');
              }}
              getServicePrice={getServicePrice}
            />
          )}

          {step === 2 && (
            <StepProfissional
              key="step2"
              profissionais={profissionais}
              selectedProfissional={selectedProfissional}
              onSelectProfissional={(p) => {
                setSelectedProfissional(p);
                setSelectedSlot('');
                setErrorMsg('');
              }}
            />
          )}

          {step === 3 && (
            <StepDataHora
              key="step3"
              selectedDate={selectedDate}
              onSelectDay={calendar.handleSelectDay}
              currentCalendarMonth={calendar.currentCalendarMonth}
              currentCalendarYear={calendar.currentCalendarYear}
              onPrevMonth={calendar.handlePrevMonth}
              onNextMonth={calendar.handleNextMonth}
              isDateInPast={calendar.isDateInPast}
              calendarCells={calendar.calendarCells}
            />
          )}

          {step === 4 && (
            <StepHorario
              key="step4"
              loadingSlots={loadingSlots}
              availableSlots={availableSlots}
              selectedSlot={selectedSlot}
              onSelectSlot={(slot) => {
                setSelectedSlot(slot);
                setErrorMsg('');
              }}
            />
          )}

          {step === 5 && (
            <StepConfirmacao
              key="step5"
              nomeCliente={nomeCliente}
              onNomeClienteChange={setNomeCliente}
              telefoneCliente={telefoneCliente}
              onTelefoneClienteChange={setTelefoneCliente}
              observacao={observacao}
              onObservacaoChange={setObservacao}
              onSubmit={handleBookNow}
              selectedServices={selectedServices}
              totalDuracao={totalDuracao}
              selectedProfissional={selectedProfissional}
              selectedDate={selectedDate}
              selectedSlot={selectedSlot}
              totalPreco={totalPreco}
            />
          )}

          {step === 6 && successBooking && (
            <StepSucesso
              key="step6"
              successBooking={successBooking}
              nomeCliente={nomeCliente}
              selectedProfissional={selectedProfissional}
              selectedServices={selectedServices}
              selectedDate={selectedDate}
              selectedSlot={selectedSlot}
              totalDuracao={totalDuracao}
              totalPreco={totalPreco}
              onPrint={handlePrintPDF}
              onVerAgendamentos={() => {
                resetWizard();
                onBookingSuccess();
              }}
              onNovoAgendamento={resetWizard}
            />
          )}
        </AnimatePresence>
      </div>

        {/* Global Wizard Navigation Footer (Always pinned at the bottom on all screen sizes) */}
        {step < 6 && (
          <WizardFooter
            step={step}
            selectedServices={selectedServices}
            totalDuracao={totalDuracao}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            totalPreco={totalPreco}
            submitting={submitting}
            canContinueNext={canContinueNext}
            onBack={handleBackStep}
            onNext={handleNextStep}
          />
        )}
      </div>

    {/* Pop-up Google Account Login (Booking trigger) */}
    <GoogleLoginPopup
      open={showGoogleLoginPopup}
      isGoogleLoading={isGoogleLoading}
      onClose={() => setShowGoogleLoginPopup(false)}
      onGoogleLogin={handleGoogleLogin}
      onOpenTelefoneAuth={() => {
        setShowGoogleLoginPopup(false);
        setShowTelefoneAuth(true);
      }}
      onContinueWithoutLogin={() => {
        setShowGoogleLoginPopup(false);
        localStorage.removeItem('pending_booking');
        submitBooking();
      }}
    />

    {showTelefoneAuth && (
      <ClientAuthModal onClose={() => setShowTelefoneAuth(false)} />
    )}
  </>
  );
}
