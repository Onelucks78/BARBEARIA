import { isSupabaseConfigured, serviceClient } from '../../shared/supabase.ts';
import { loadDB, saveDB } from '../../database.ts';
import { getTodayLocalDateString } from '../../data/time.ts';
import * as stripe from '../../shared/stripe-client.ts';

// --- IDEMPOTÊNCIA DO WEBHOOK DA STRIPE ---
// A Stripe reentrega o MESMO evento sempre que a gente responde 500 ou estoura
// o timeout. Sem trava, cada reentrega inseria outro lançamento financeiro e
// inflava o faturamento. Fonte da verdade: tabela `stripe_webhook_events`
// (id = event.id da Stripe). Sem Supabase, cai num Set em memória
// (best-effort — só cobre o processo atual, serve pra dev/preview).
const eventosStripeProcessados = new Set<string>();

export async function eventoStripeJaProcessado(eventId: string): Promise<boolean> {
  if (eventosStripeProcessados.has(eventId)) return true;

  const client = isSupabaseConfigured() ? serviceClient() : null;
  if (!client) return false;

  try {
    const { data, error } = await client
      .from('stripe_webhook_events')
      .select('id')
      .eq('id', eventId)
      .maybeSingle();

    if (error) {
      // Falha na checagem não pode derrubar o webhook: seguimos o processamento.
      console.warn('[Stripe Webhook] Falha ao checar idempotência:', error.message);
      return false;
    }
    return Boolean(data);
  } catch (err: any) {
    console.warn('[Stripe Webhook] Erro ao checar idempotência:', err?.message);
    return false;
  }
}

// Só é chamado DEPOIS do processamento bem-sucedido — se algo explodir no meio,
// o evento continua "não processado" e a reentrega da Stripe conserta o estado.
export async function marcarEventoStripeProcessado(eventId: string, tipo: string): Promise<void> {
  eventosStripeProcessados.add(eventId);

  const client = isSupabaseConfigured() ? serviceClient() : null;
  if (!client) return;

  try {
    const { error } = await client
      .from('stripe_webhook_events')
      .insert({ id: eventId, type: tipo });
    // 23505 = PK duplicada (corrida entre duas entregas simultâneas) — ok ignorar.
    if (error && error.code !== '23505') {
      console.warn('[Stripe Webhook] Falha ao registrar evento processado:', error.message);
    }
  } catch (err: any) {
    console.warn('[Stripe Webhook] Erro ao registrar evento processado:', err?.message);
  }
}

// --- POLÍTICA DE INADIMPLÊNCIA ---
// isClientVip() (server/storage.ts) só considera VIP quem tem status === 'ativo'.
// past_due entra como 'ativo' de propósito: a Stripe ainda tenta recobrar por ~2
// semanas e cortar o acesso na primeira falha de cartão é agressivo demais.
// O corte real acontece em unpaid/canceled/incomplete_expired.
export function mapearStatusAssinatura(stripeStatus: string): 'ativo' | 'cancelado' {
  if (stripeStatus === 'active' || stripeStatus === 'trialing' || stripeStatus === 'past_due') {
    return 'ativo';
  }
  if (stripeStatus === 'unpaid' || stripeStatus === 'canceled' || stripeStatus === 'incomplete_expired') {
    return 'cancelado';
  }
  // incomplete / paused e afins: sem pagamento confirmado, não libera VIP.
  console.warn(`[Stripe] Status de assinatura sem mapeamento: ${stripeStatus} → cancelado`);
  return 'cancelado';
}

// Mescla um patch dentro de observacoes.subscription do cliente (as observações
// guardam um JSON). Mesclar em vez de sobrescrever preserva campos que outro
// evento já tinha gravado (plano, referência, pendência).
export async function patchSubscriptionObservacoes(email: string, patch: Record<string, any>): Promise<boolean> {
  const client = isSupabaseConfigured() ? serviceClient() : null;
  if (!client) return false;

  const { data: clientes } = await client
    .from('clientes')
    .select('id, observacoes')
    .eq('email', email)
    .limit(1);
  if (!clientes || clientes.length === 0) {
    // Assinou na Stripe com um e-mail que não existe na base de clientes.
    console.warn(`[Stripe] Cliente não encontrado para o e-mail da assinatura: ${email}`);
    return false;
  }

  const cliente = clientes[0];
  let obs: any = {};
  try {
    if (cliente.observacoes && cliente.observacoes.trim().startsWith('{')) {
      obs = JSON.parse(cliente.observacoes);
    }
  } catch { obs = {}; }

  obs.subscription = {
    ...(obs.subscription || {}),
    ...patch,
    updatedAt: new Date().toISOString()
  };

  const { error } = await client.from('clientes').update({ observacoes: JSON.stringify(obs) }).eq('id', cliente.id);
  if (error) {
    // Falha de escrita NÃO pode virar 200: a Stripe não reentrega e o cliente
    // fica sem VIP depois de pagar. O webhook converte isso em 5xx e reenvia.
    throw new Error(`[Stripe] Falha ao gravar observacoes do cliente ${email}: ${error.message}`);
  }
  return true;
}

// Resolve o e-mail do cliente a partir do customer da Stripe.
export async function emailDoCustomerStripe(customerId: string): Promise<string | null> {
  if (!customerId) return null;
  const stripeClient = stripe.getStripeClientForWebhook();
  if (!stripeClient) return null;
  try {
    const customer: any = await stripeClient.customers.retrieve(customerId);
    if (customer && !customer.deleted && customer.email) return customer.email as string;
  } catch (err: any) {
    console.error('[Stripe Webhook] Erro ao buscar customer:', err?.message);
  }
  return null;
}

// Extrai o plano de uma invoice tolerando as DUAS formas da API da Stripe.
// Da Basil em diante os metadados da assinatura vivem em
// invoice.parent.subscription_details e o preço da linha em
// pricing.price_details.price; antes disso era subscription_details na raiz e
// lines.data[].price.id. A versão do payload é definida pela CONTA (não pelo SDK),
// então lemos os dois formatos. Último recurso: consulta a assinatura, cujo
// subscription item continua expondo price.id em qualquer versão.
export async function planoDaInvoice(invoice: any): Promise<string | null> {
  const metaPlan =
    invoice?.parent?.subscription_details?.metadata?.plan ||
    invoice?.subscription_details?.metadata?.plan ||
    invoice?.metadata?.plan;
  if (metaPlan) return metaPlan as string;

  const linha = invoice?.lines?.data?.[0];
  const precoNovo = linha?.pricing?.price_details?.price;
  const priceId =
    (typeof precoNovo === 'string' ? precoNovo : precoNovo?.id) ||
    linha?.price?.id ||
    null;
  const porPreco = stripe.planFromPriceId(priceId);
  if (porPreco) return porPreco;

  const subRef = invoice?.parent?.subscription_details?.subscription || invoice?.subscription;
  const subId = typeof subRef === 'string' ? subRef : subRef?.id;
  if (!subId) return null;

  const stripeClient = stripe.getStripeClientForWebhook();
  if (!stripeClient) return null;
  try {
    const sub: any = await stripeClient.subscriptions.retrieve(subId);
    return sub.metadata?.plan || stripe.planFromPriceId(sub.items?.data?.[0]?.price?.id);
  } catch (err: any) {
    console.error('[Stripe Webhook] Erro ao resolver plano da invoice:', err?.message);
    return null;
  }
}

// plan === null significa "não consegui identificar o plano": nesse caso o plano
// já gravado no cliente é preservado, em vez de sobrescrito por um chute.
export async function registrarAssinatura(email: string | undefined, plan: string | null, valor: number, referenceId: string) {
  if (!email) return;
  // Data local (UTC-3), não UTC: pagamento às 21:30 pertence ao dia local.
  const hojeLocal = getTodayLocalDateString();
  const planoDescricao = plan || 'plano não identificado';

  // renews_at: a área do cliente (UserLayout.tsx:84) e o painel do barbeiro
  // (AdminLayout.tsx:1030) tratam a ausência dessa data como plano vencido. O webhook
  // nunca a gravava, então quem pagava aparecia como vencido no mesmo dia.
  const vigente = await stripe.getActiveSubscription(email);
  const renewsAt = vigente?.currentPeriodEnd ?? null;

  // Só confirma `ativo` quando existe assinatura vigente na Stripe. Um invoice.paid
  // atrasado, depois de subscription.deleted, não pode ressuscitar quem cancelou —
  // nesse caso o status atual do cliente é preservado pelo merge.
  const patchAssinatura = {
    ...(vigente ? { status: 'ativo' as const } : {}),
    ...(plan ? { plan } : {}),
    ...(renewsAt ? { renews_at: renewsAt } : {}),
    price: valor,
    stripeReferenceId: referenceId,
    pendencia: false
  };

  if (isSupabaseConfigured()) {
    const client = serviceClient();
    if (!client) return;

    // VIP primeiro, receita depois: o lançamento não é idempotente, então ele é a
    // última escrita. Se a assinatura falhar, o webhook devolve 5xx e a reentrega
    // da Stripe não encontra receita duplicada.
    await patchSubscriptionObservacoes(email, patchAssinatura);

    const { data: barb } = await client.from('barbeiros').select('id').eq('ativo', true).limit(1).single();
    const barbeiroId = barb?.id || 'b-1';

    await client.from('lancamentos_financeiros').insert({
      barbeiro_id: barbeiroId,
      profissional_id: null,
      tipo: 'entrada',
      descricao: `Assinatura Stripe (${planoDescricao}): ${email}`,
      valor,
      categoria: 'Plano',
      forma_pagamento: 'outro',
      data: hojeLocal
    });
    return;
  }

  const db = loadDB();
  const barbeiroId = db.barbeiros[0]?.id || 'b-1';
  db.lancamentos_financeiros.push({
    id: `lf-stripe-${Date.now()}`,
    barbeiro_id: barbeiroId,
    profissional_id: null,
    tipo: 'entrada',
    descricao: `Assinatura Stripe (${plan}): ${email}`,
    valor,
    categoria: 'Plano',
    forma_pagamento: 'outro',
    agendamento_id: null,
    produto_id: null,
    data: hojeLocal,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  const cliente = db.clientes.find(c => c.email && c.email.toLowerCase() === email.toLowerCase());
  if (cliente) {
    let obs: any = {};
    try {
      if (cliente.observacoes && cliente.observacoes.trim().startsWith('{')) {
        obs = JSON.parse(cliente.observacoes);
      }
    } catch { obs = {}; }
    obs.subscription = {
      ...(obs.subscription || {}),
      ...patchAssinatura,
      updatedAt: new Date().toISOString()
    };
    cliente.observacoes = JSON.stringify(obs);
  }
  saveDB(db);
}
