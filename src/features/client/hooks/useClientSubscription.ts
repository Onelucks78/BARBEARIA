import { useCallback, useEffect, useState } from 'react';
import { authedFetch } from '../../../lib/supabase.ts';
import { PLANOS } from '../lib/planos.ts';

interface LoggedClient {
  nome: string;
  email: string;
  telefone: string;
  foto_url?: string;
  observacoes?: string;
}

interface UseClientSubscriptionParams {
  loggedClient: LoggedClient;
  onProfileUpdate: (client: any) => void;
  activeTab: string;
}

/**
 * Assinatura VIP do cliente: leitura do pacote em observacoes, progresso do
 * ciclo, refresh na Stripe e ações de checkout/portal/cancelamento.
 */
export function useClientSubscription({
  loggedClient,
  onProfileUpdate,
  activeTab
}: UseClientSubscriptionParams) {
  const [subscription, setSubscription] = useState<any>(null);
  const currentPlano = PLANOS.find(p => p.key === (subscription?.plan || '').toLowerCase());
  const planoDisplayName = currentPlano ? currentPlano.nome : (subscription?.plan || 'VIP');

  const getClientPlanProgress = () => {
    if (!subscription || subscription.status !== 'ativo' || !subscription.renews_at) {
      return null;
    }
    const renewsDate = new Date(subscription.renews_at);
    const now = new Date();
    const startDate = new Date(renewsDate);
    startDate.setDate(startDate.getDate() - 30);

    const totalTime = renewsDate.getTime() - startDate.getTime();
    const elapsedTime = Math.max(0, now.getTime() - startDate.getTime());
    const percent = Math.min(100, Math.round((elapsedTime / totalTime) * 100)) || 10;
    const remainingDays = Math.max(0, Math.ceil((renewsDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    
    return {
      percent,
      remainingDays,
      cycleEnd: renewsDate.toLocaleDateString('pt-BR')
    };
  };

  const clientPlanStats = getClientPlanProgress();

  // Stripe Checkout & Portal States
  const [redirectingPlan, setRedirectingPlan] = useState<string | null>(null);
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [showPortalShortcut, setShowPortalShortcut] = useState(false);

  // Stripe Cancelamento (agendado para o fim do período vigente)
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [cancelNotice, setCancelNotice] = useState('');

  // Pagamento em atraso sinalizado pelo backend dentro de subscription
  const hasPendencia = Boolean(subscription?.pendencia);

  // Helper to parse packed subscription from client's observacoes
  useEffect(() => {
    if (loggedClient.observacoes) {
      try {
        if (loggedClient.observacoes.trim().startsWith('{')) {
          const parsed = JSON.parse(loggedClient.observacoes);
          if (parsed.subscription) {
            setSubscription(parsed.subscription);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to parse packed subscription:", e);
      }
    }
    setSubscription(null);
  }, [loggedClient.observacoes]);

  // Refresh do status da assinatura direto na Stripe (autocura no servidor).
  // Roda ao voltar do checkout (?session_id=...), ao abrir a aba "Meu Plano"
  // e de tempos em tempos na área do cliente — garante que quem pagou vira VIP
  // mesmo se o webhook atrasar, e que quem cancelou deixa de ser VIP.
  const refreshSubscriptionStatus = useCallback(async () => {
    try {
      const res = await authedFetch('/api/stripe/subscription');
      const data = await res.json().catch(() => ({} as any));
      if (data?.ativo) {
        const parsed = (() => {
          try {
            const p = JSON.parse(loggedClient.observacoes || '');
            return p;
          } catch { return {}; }
        })();
        const plano = data.plan || parsed.subscription?.plan || 'vip';
        const updated = { ...loggedClient, observacoes: JSON.stringify({ ...parsed, subscription: { ...(parsed.subscription || {}), status: 'ativo', plan: plano, renews_at: data.currentPeriodEnd || parsed.subscription?.renews_at, pendencia: false, updatedAt: new Date().toISOString() } }) };
        onProfileUpdate(updated);
      }
    } catch { /* silencioso: o webhook corrige quando chegar */ }
  }, [loggedClient, onProfileUpdate]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const voltouDoCheckout = params.get('session_id') || window.location.pathname.includes('/planos/sucesso');
    if (voltouDoCheckout) {
      refreshSubscriptionStatus();
      // limpa a query pra não repetir o refresh a cada render/navegação
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [refreshSubscriptionStatus]);

  useEffect(() => {
    if (activeTab === 'assinatura') refreshSubscriptionStatus();
  }, [activeTab, refreshSubscriptionStatus]);

  useEffect(() => {
    const id = window.setInterval(refreshSubscriptionStatus, 120000);
    return () => window.clearInterval(id);
  }, [refreshSubscriptionStatus]);

  const handleStartStripeCheckout = async (planoKey: string) => {
    setRedirectingPlan(planoKey);
    setCheckoutError('');
    setShowPortalShortcut(false);
    try {
      // O servidor identifica o cliente pelo JWT — não enviamos e-mail/nome.
      const res = await authedFetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        body: { planId: planoKey }
      });
      const data = await res.json().catch(() => ({} as any));

      if (res.status === 409 || data?.code === 'already_subscribed') {
        setCheckoutError('Você já possui um plano ativo.');
        setShowPortalShortcut(true);
        setRedirectingPlan(null);
        return;
      }

      if (res.ok && data?.url) {
        window.location.href = data.url;
      } else {
        setCheckoutError(data?.error || 'Erro ao gerar checkout seguro da Stripe.');
        setRedirectingPlan(null);
      }
    } catch (err) {
      setCheckoutError('Falha de conexão com a Stripe.');
      setRedirectingPlan(null);
    }
  };

  const handleOpenStripePortal = async () => {
    setIsOpeningPortal(true);
    try {
      const res = await authedFetch('/api/stripe/portal');
      const data = await res.json().catch(() => ({} as any));
      if (res.ok && data?.url) {
        window.location.href = data.url;
      } else {
        alert(data?.error || 'Não foi possível acessar o portal de faturamento.');
        setIsOpeningPortal(false);
      }
    } catch {
      alert('Erro de conexão ao abrir portal Stripe.');
      setIsOpeningPortal(false);
    }
  };

  const handleCancelSubscription = async () => {
    const confirmado = confirm(
      `Deseja cancelar o seu Plano ${planoDisplayName}?\n\n` +
      'O cancelamento vale a partir do fim do período já pago: você continua com acesso VIP e todos os benefícios até essa data, e nenhuma nova cobrança será feita depois dela.'
    );
    if (!confirmado) return;

    setIsCancelling(true);
    setCancelError('');
    setCancelNotice('');
    try {
      // O servidor identifica o cliente pelo JWT — sem body.
      const res = await authedFetch('/api/stripe/cancel-subscription', { method: 'POST' });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data?.ok) {
        setCancelError(data?.error || 'Não foi possível cancelar a assinatura. Tente novamente.');
        return;
      }

      // Importante: NÃO limpamos o estado local da assinatura.
      // O cliente segue VIP até o fim do período; quem vira o status é o webhook da Stripe.
      const fim = data.currentPeriodEnd ? new Date(data.currentPeriodEnd) : null;
      const fimValido = fim && !isNaN(fim.getTime());
      setCancelNotice(
        fimValido
          ? `Cancelamento agendado. Você continua com acesso ao Plano ${planoDisplayName} até ${fim!.toLocaleDateString('pt-BR')} e não haverá novas cobranças.`
          : `Cancelamento agendado. Você continua com acesso ao Plano ${planoDisplayName} até o fim do período já pago e não haverá novas cobranças.`
      );
    } catch (e) {
      console.error(e);
      setCancelError('Erro de conexão ao cancelar a assinatura.');
    } finally {
      setIsCancelling(false);
    }
  };

  return {
    subscription,
    currentPlano,
    planoDisplayName,
    clientPlanStats,
    hasPendencia,
    redirectingPlan,
    isOpeningPortal,
    checkoutError,
    showPortalShortcut,
    isCancelling,
    cancelError,
    cancelNotice,
    handleStartStripeCheckout,
    handleOpenStripePortal,
    handleCancelSubscription
  };
}
