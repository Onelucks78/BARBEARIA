import { Router } from 'express';
import { requireAuth, AuthRequest } from '../../shared/auth.ts';
import { isSupabaseConfigured, serviceClient } from '../../shared/supabase.ts';
import { loadDB } from '../../database.ts';
import * as storage from '../../storage.ts';
import * as stripe from '../../shared/stripe-client.ts';
import { patchSubscriptionObservacoes } from './subscription-state.ts';

export function createBillingRoutes(): Router {
  const PORT = Number(process.env.PORT) || 3000;
  const router = Router();

  // --- STRIPE: LISTAR PLANOS ---
  router.get('/stripe/plans', (req, res) => {
    res.json(stripe.getPlanos());
  });

  // --- STRIPE: CRIAR CHECKOUT SESSION ---
  // requireAuth + req.userEmail: o cliente só assina PRA SI MESMO. Nada de e-mail
  // vindo do corpo da requisição — era um jeito de assinar em nome de terceiros.
  router.post('/stripe/create-checkout-session', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { planId, nome } = req.body as { planId: string; nome?: string };
      const email = req.userEmail;
      if (!planId) {
        return res.status(400).json({ error: 'planId é obrigatório.' });
      }
      if (!email) {
        return res.status(401).json({ error: 'Sessão sem e-mail. Faça login novamente.' });
      }

      const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
      const result = await stripe.createCheckoutSession({
        planId,
        clienteEmail: email,
        clienteNome: nome || email,
        // liga o customer da Stripe ao usuário do Supabase Auth
        clienteId: req.userId,
        successUrl: `${appUrl}/planos/sucesso?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${appUrl}/planos`
      });

      // Já tem assinatura ativa: 409 pro front tratar (mandar pro portal, não pro checkout).
      if (result.code === 'already_subscribed') {
        return res.status(409).json({
          error: result.error || 'Você já possui uma assinatura ativa.',
          code: 'already_subscribed'
        });
      }

      if (result.error) {
        return res.status(400).json({ error: result.error });
      }

      res.json({ url: result.url });
    } catch (err: any) {
      console.error('[Stripe] Erro ao criar checkout:', err);
      res.status(500).json({ error: 'Erro ao criar sessão de checkout.' });
    }
  });

  // --- STRIPE: CUSTOMER PORTAL ---
  // IDOR corrigido: o portal de faturamento é sempre o de quem está logado.
  // O ?email= da query é IGNORADO de propósito — era o buraco que entregava
  // o faturamento de qualquer cliente pra qualquer pessoa.
  router.get('/stripe/portal', requireAuth, async (req: AuthRequest, res) => {
    try {
      const email = req.userEmail;
      if (!email) {
        return res.status(401).json({ error: 'Sessão sem e-mail. Faça login novamente.' });
      }

      const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
      const result = await stripe.createPortalSession({
        customerEmail: email,
        returnUrl: `${appUrl}/planos`
      });

      if (result.error) {
        return res.status(400).json({ error: result.error });
      }

      res.json({ url: result.url });
    } catch (err: any) {
      console.error('[Stripe] Erro ao criar portal:', err);
      res.status(500).json({ error: 'Erro ao criar portal do cliente.' });
    }
  });

  // --- STRIPE: CANCELAR ASSINATURA (no fim do período pago) ---
  // O cancelamento tem que acontecer NA STRIPE — antes o front só "cancelava"
  // localmente e o cartão do cliente seguia sendo cobrado pra sempre.
  // As observações do cliente NÃO são tocadas aqui: quem atualiza é o webhook
  // customer.subscription.updated/deleted, mantendo uma fonte da verdade só.
  router.post('/stripe/cancel-subscription', requireAuth, async (req: AuthRequest, res) => {
    try {
      const email = req.userEmail;
      if (!email) {
        return res.status(401).json({ error: 'Sessão sem e-mail. Faça login novamente.' });
      }

      const result = await stripe.cancelSubscriptionAtPeriodEnd(email);
      if (!result.ok) {
        return res.status(400).json({ error: result.error || 'Não foi possível cancelar a assinatura.' });
      }

      console.log(`[Stripe] Cancelamento agendado para o fim do período: ${email}`);
      res.json({ ok: true, currentPeriodEnd: result.currentPeriodEnd });
    } catch (err: any) {
      console.error('[Stripe] Erro ao cancelar assinatura:', err);
      res.status(500).json({ error: 'Erro ao cancelar assinatura.' });
    }
  });

  // --- STRIPE: STATUS DA ASSINATURA DO CLIENTE ---
  // Mesma correção de IDOR do portal: só o próprio status, vindo do JWT.
  //
  // Autocura: o status gravado nas observações vem do webhook. Se o webhook
  // atrasar ou se perder (ex.: indisponibilidade no momento do pagamento), o
  // cliente PAGO ficaria sem VIP pra sempre. Por isso este endpoint também
  // consulta a Stripe DIRETO (fonte da verdade) e reconcilia as observações
  // quando encontra assinatura ativa — o VIP vira assim que a Stripe confirmar,
  // sem depender da entrega do webhook.
  router.get('/stripe/subscription', requireAuth, async (req: AuthRequest, res) => {
    try {
      const email = req.userEmail;
      if (!email) {
        return res.status(401).json({ error: 'Sessão sem e-mail. Faça login novamente.' });
      }

      // 1) Rápido: se as observações locais já marcam VIP, devolve direto.
      let observacoesLocais: string | null = null;
      if (isSupabaseConfigured()) {
        const client = serviceClient();
        if (client) {
          const { data: clientes } = await client.from('clientes').select('observacoes').eq('email', email).limit(1);
          if (clientes && clientes.length > 0) observacoesLocais = clientes[0].observacoes;
        }
      } else {
        const db = loadDB();
        const cliente = db.clientes.find(c => c.email && c.email.toLowerCase() === email.toLowerCase());
        if (cliente) observacoesLocais = cliente.observacoes;
      }

      if (observacoesLocais && storage.isClientVip(observacoesLocais)) {
        return res.json({
          ativo: true,
          plan: storage.getClientPlan(observacoesLocais),
          observacoes: observacoesLocais
        });
      }

      // 2) Autocura: consulta a Stripe direto. Se existir assinatura ativa,
      //    grava o VIP nas observações e devolve ativo.
      let vigente: Awaited<ReturnType<typeof stripe.getActiveSubscription>> = null;
      try {
        vigente = await stripe.getActiveSubscription(email);
      } catch (err: any) {
        console.error('[Stripe] Erro ao consultar assinatura direto na Stripe:', err?.message);
      }

      if (vigente) {
        // Fora do try acima de propósito: falha ao GRAVAR o VIP precisa virar 500
        // (o cliente tenta de novo), não um "ativo: false" que esconde o erro.
        await patchSubscriptionObservacoes(email, {
          status: 'ativo',
          ...(vigente.plan ? { plan: vigente.plan } : {}),
          ...(vigente.currentPeriodEnd ? { renews_at: vigente.currentPeriodEnd } : {}),
          stripeReferenceId: vigente.id,
          pendencia: false
        });
        return res.json({
          ativo: true,
          plan: vigente.plan,
          currentPeriodEnd: vigente.currentPeriodEnd
        });
      }

      return res.json({ ativo: false });
    } catch (err: any) {
      console.error('[Stripe] Erro ao buscar assinatura:', err);
      res.status(500).json({ error: 'Erro ao buscar assinatura.' });
    }
  });

  return router;
}
