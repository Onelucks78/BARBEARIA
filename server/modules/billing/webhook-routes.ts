import { Router } from 'express';
import * as stripe from '../../shared/stripe-client.ts';
import {
  eventoStripeJaProcessado,
  marcarEventoStripeProcessado,
  mapearStatusAssinatura,
  patchSubscriptionObservacoes,
  emailDoCustomerStripe,
  planoDaInvoice,
  registrarAssinatura
} from './subscription-state.ts';

export function createStripeWebhookRoutes(): Router {
  const router = Router();

  // --- STRIPE WEBHOOK ---
  router.post('/stripe/webhook', async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !webhookSecret) {
      console.warn('[Stripe Webhook] Assinatura ou webhook secret ausente.');
      return res.status(400).json({ error: 'Assinatura ausente.' });
    }

    const stripeClient = stripe.getStripeClientForWebhook();
    if (!stripeClient) {
      console.warn('[Stripe Webhook] Stripe não configurado.');
      return res.status(500).json({ error: 'Stripe não configurado.' });
    }

    let event: any;
    try {
      event = stripeClient.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error('[Stripe Webhook] Assinatura inválida:', err.message);
      return res.status(400).json({ error: `Assinatura inválida: ${err.message}` });
    }

    // Idempotência: se a Stripe já entregou esse evento antes, não processa de novo.
    // Sem isso, todo retry (500/timeout) duplicava o lançamento financeiro.
    if (await eventoStripeJaProcessado(event.id)) {
      console.log(`[Stripe Webhook] Evento duplicado ignorado: ${event.id} (${event.type})`);
      return res.json({ received: true, duplicate: true });
    }

    try {
      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object;
          const email = session.customer_details?.email || session.metadata?.cliente_email;
          let plan = session.metadata?.plan;

          if (!plan && session.subscription) {
            try {
              const stripeClient = stripe.getStripeClientForWebhook();
              if (stripeClient) {
                const sub: any = await stripeClient.subscriptions.retrieve(session.subscription as string);
                plan = sub.metadata?.plan;
                if (!plan && sub.items?.data?.length > 0) {
                  plan = stripe.planFromPriceId(sub.items.data[0].price?.id);
                }
              }
            } catch (e) {
              console.error('[Stripe Webhook] Erro ao buscar subscrição no checkout:', e);
            }
          }
          // Piso só no checkout: aqui NÓS mesmos setamos metadata.plan, então cair
          // aqui é anomalia. O customer.subscription.updated corrige logo em seguida.
          if (!plan) {
            console.error(`[Stripe] Plano não identificado no checkout ${session.id} — usando 'essential' como piso.`);
            plan = 'essential';
          }
          const valor = (session.amount_total || 0) / 100;

          // Só registra receita de dinheiro que REALMENTE entrou. Checkout pode
          // completar com pagamento pendente (boleto, 3DS, etc) — nesse caso quem
          // lança a receita é o invoice.paid, quando o dinheiro cai.
          if (session.payment_status !== 'paid') {
            console.log(`[Stripe] Checkout sem pagamento confirmado (payment_status=${session.payment_status}): ${email} — nada lançado.`);
            break;
          }

          await registrarAssinatura(email, plan, valor, session.id);
          console.log(`[Stripe] Checkout concluído: ${email} → ${plan} (R$ ${valor})`);
          break;
        }

        case 'invoice.paid': {
          const invoice = event.data.object;
          const email = invoice.customer_email || await emailDoCustomerStripe(invoice.customer as string);
          const valor = (invoice.amount_paid || 0) / 100;
          // Nunca chute o plano numa renovação: chutar 'essential' rebaixa
          // silenciosamente quem paga Premium/Exclusive. null = preserva o atual.
          const plan = await planoDaInvoice(invoice);
          if (!plan) {
            console.error(`[Stripe] Plano não identificado na invoice ${invoice.id} — plano anterior do cliente preservado.`);
          }

          if (email && invoice.billing_reason === 'subscription_cycle') {
            await registrarAssinatura(email, plan, valor, invoice.id);
            console.log(`[Stripe] Pagamento recorrente: ${email} → ${plan} (R$${valor.toFixed(2)})`);
          }
          break;
        }

        // Falha de cobrança: NÃO derruba o VIP. A Stripe ainda vai tentar recobrar
        // (dunning, ~2 semanas). Só marcamos a pendência pro front avisar o cliente.
        // Quem realmente corta o acesso é o unpaid/canceled em subscription.updated.
        case 'invoice.payment_failed': {
          const invoice = event.data.object;
          const email = invoice.customer_email || await emailDoCustomerStripe(invoice.customer as string);
          if (!email) {
            console.warn('[Stripe] invoice.payment_failed sem e-mail do cliente — ignorado.');
            break;
          }
          await patchSubscriptionObservacoes(email, { pendencia: true });
          console.log(`[Stripe] Pagamento falhou: ${email} → pendência marcada (acesso mantido).`);
          break;
        }

        case 'customer.subscription.updated': {
          const sub = event.data.object;
          const customerId = sub.customer as string;
          let plan = sub.metadata?.plan;
          if (!plan && sub.items?.data?.length > 0) {
            plan = stripe.planFromPriceId(sub.items.data[0].price?.id);
          }
          // Sem chute: este é justamente o evento que corrige o plano do cliente.
          // Se não deu pra identificar, preserva o que já está gravado.
          if (!plan) {
            console.error(`[Stripe] Plano não identificado na assinatura ${sub.id} — plano anterior preservado.`);
          }

          const email = await emailDoCustomerStripe(customerId);
          if (!email) break;

          const status = mapearStatusAssinatura(sub.status);
          // Mesma razão do renews_at em registrarAssinatura: sem esta data a interface
          // mostra o plano como vencido mesmo estando em dia.
          const renewsAt = stripe.extrairCurrentPeriodEnd(sub);
          const atualizou = await patchSubscriptionObservacoes(email, {
            status,
            ...(plan ? { plan } : {}),
            ...(renewsAt ? { renews_at: renewsAt } : {}),
            stripeReferenceId: sub.id,
            // past_due = cartão falhou mas ainda em recobrança; active/trialing limpa a pendência.
            pendencia: sub.status === 'past_due'
          });
          if (atualizou) {
            console.log(`[Stripe] Assinatura atualizada: ${email} → ${plan} (${sub.status} → ${status})`);
          }
          break;
        }

        case 'customer.subscription.deleted': {
          const sub = event.data.object;
          const email = await emailDoCustomerStripe(sub.customer as string);
          if (!email) break;

          const atualizou = await patchSubscriptionObservacoes(email, {
            status: 'cancelado',
            pendencia: false
          });
          if (atualizou) {
            console.log(`[Stripe] Assinatura cancelada: ${email}`);
          }
          break;
        }

        default:
          console.log(`[Stripe] Evento ignorado: ${event.type}`);
      }

      // Só marca como processado no fim, com tudo já persistido.
      await marcarEventoStripeProcessado(event.id, event.type);

      res.json({ received: true });
    } catch (err: any) {
      // 500 de propósito: a Stripe DEVE reentregar. A idempotência acima é que
      // impede a reentrega de duplicar lançamento financeiro.
      console.error('[Stripe Webhook Error]', err);
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
