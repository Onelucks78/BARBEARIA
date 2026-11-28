import React from 'react';
import { Calendar, CheckCircle2, ChevronRight, Clock, CreditCard, Crown, ShoppingBag, Sparkles } from 'lucide-react';
import { Produto } from '../../../types.ts';
import { PlanoAssinatura, PLANOS, formatBRL, formatPreco } from '../lib/planos.ts';
import { chaveAgoraWallClock } from '../lib/agora.ts';
import { chaveDoWallClock, dataDoWallClock, horaDoWallClock } from '../../../lib/data-local.ts';
import BillingAlerts, { BillingAlertsProps } from '../components/BillingAlerts.tsx';
import { ClientTab } from '../components/MobileNavDrawer.tsx';

interface PainelTabProps {
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
    observacoes?: string;
  };
  subscription: any;
  currentPlano: PlanoAssinatura | undefined;
  planoDisplayName: string;
  clientBookings: any[];
  activeProducts: Produto[];
  billing: BillingAlertsProps;
  onSelectTab: (tab: ClientTab) => void;
  onStartCheckout: (planoKey: string) => void;
  redirectingPlan: string | null;
}

export default function PainelTab({
  loggedClient,
  subscription,
  currentPlano,
  planoDisplayName,
  clientBookings,
  activeProducts,
  billing,
  onSelectTab,
  onStartCheckout,
  redirectingPlan
}: PainelTabProps) {
  // Próximo atendimento: só reservas futuras com status ativo, a mais próxima
  // primeiro. `inicio_em` é wall-clock, então a comparação é por chave literal.
  const agoraChave = chaveAgoraWallClock();
  const proximoAgendamento = clientBookings
    .filter((b: any) =>
      b.status !== 'cancelado' &&
      b.status !== 'concluido' &&
      b.status !== 'faltou' &&
      chaveDoWallClock(b.inicio_em) >= agoraChave
    )
    .sort((a: any, b: any) => chaveDoWallClock(a.inicio_em) - chaveDoWallClock(b.inicio_em))[0];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-card via-card to-background p-6 rounded-2xl border border-border/80 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Olá, {loggedClient.nome}!
          </h2>
          <p className="text-muted-foreground text-xs font-medium">
            Sua área exclusiva na Detalhe Barbearia. Agende, acompanhe seus horários e gerencie seu plano VIP.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('agendar')}
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl shadow-md shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 cursor-pointer text-gold-glow"
          >
            <Calendar className="w-4 h-4" /> Agendar Sessão
          </button>
        </div>
      </div>

      {/* Status Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* VIP Plan Status Card */}
        <div className="bg-card/80 border border-border/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-bold flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-primary" /> Status da Assinatura
            </span>
            {subscription?.status === 'ativo' ? (
              <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full">
                Plano Ativo
              </span>
            ) : (
              <span className="bg-muted text-muted-foreground border border-border text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full">
                Sem Assinatura
              </span>
            )}
          </div>

          {subscription?.status === 'ativo' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-xl font-bold text-foreground">Plano {planoDisplayName}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Sua assinatura mensal está ativa com renovação automática. Benefícios inclusos: <strong className="text-foreground">{currentPlano ? currentPlano.beneficios.join(', ') : 'Serviços ilimitados'}</strong>.
              </p>
              <div className="pt-3 flex items-center justify-between text-xs border-t border-border/60">
                <span className="text-muted-foreground">Renovação:</span>
                <span className="text-primary font-bold">{new Date(subscription.renews_at).toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CreditCard className="w-5 h-5 text-primary" />
                <span className="text-lg font-bold text-foreground">Seja um Cliente VIP</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Assine um dos nossos planos a partir de R$ 109,99/mês e tenha cortes e barba ilimitados, sem taxas adicionais por visita.
              </p>
              <div className="pt-2">
                <button 
                  onClick={() => onSelectTab('assinatura')} 
                  className="inline-flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5" /> Conhecer Planos Mensais
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Next Session Card */}
        <div className="bg-card/80 border border-border/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-bold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary" /> Próximo Atendimento
            </span>
            {proximoAgendamento && (
              <span className="bg-primary/10 text-primary border border-primary/30 text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full">
                Confirmado
              </span>
            )}
          </div>

          {proximoAgendamento ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-primary font-bold text-lg">
                <Calendar className="w-5 h-5" />
                <span className="text-foreground">
                  {dataDoWallClock(proximoAgendamento.inicio_em)} às {horaDoWallClock(proximoAgendamento.inicio_em)}h
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Código da reserva: <strong className="text-primary">{proximoAgendamento.id}</strong>
              </p>
              <div className="pt-3 flex items-center justify-between text-xs border-t border-border/60">
                <span className="text-muted-foreground">Status: <strong className="text-primary">{proximoAgendamento.status}</strong></span>
                <button onClick={() => onSelectTab('agendamentos')} className="text-primary hover:underline font-bold cursor-pointer">Ver todos os horários →</button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Você não possui nenhuma sessão futura agendada. Escolha o melhor dia e garanta o seu horário na cadeira — agende agora em menos de 1 minuto.
              </p>
              <div className="pt-2">
                <button 
                  onClick={() => onSelectTab('agendar')} 
                  className="inline-flex items-center gap-1.5 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer text-gold-glow"
                >
                  <Calendar className="w-3.5 h-3.5" /> Marcar Horário Agora
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Vitrine de Produtos no Painel do Cliente */}
      {activeProducts.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-border/60">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" /> Vitrine de Produtos Recomendados
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Cosméticos de uso profissional para compra durante o seu atendimento — leve o resultado do seu corte para casa.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeProducts.slice(0, 4).map((p) => (
              <div 
                key={p.id}
                className="bg-card border border-border/70 hover:border-primary/40 rounded-xl p-3.5 transition-all duration-300 shadow-sm hover:shadow-md flex flex-col justify-between group"
              >
                <div className="space-y-2.5">
                  <div className="h-32 bg-muted rounded-lg overflow-hidden border border-border/60 relative">
                    <img src={p.imagem_url} alt={p.nome} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" referrerPolicy="no-referrer" />
                    {p.estoque > 0 ? (
                      <span className="absolute top-2 right-2 bg-primary/90 text-primary-foreground text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md shadow-sm">
                        Em Estoque
                      </span>
                    ) : (
                      <span className="absolute top-2 right-2 bg-red-500/90 text-white text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md shadow-sm">
                        Esgotado
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-foreground text-sm group-hover:text-primary transition-colors line-clamp-1">{p.nome}</h4>
                    <p className="text-muted-foreground text-[11px] leading-relaxed line-clamp-2">{p.descricao}</p>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground">
                    {formatBRL(p.preco)}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-medium">
                    {p.estoque} dispon.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Seção VIP de Planos no Painel Principal com Ação Direta de Assinatura */}
      <div className="space-y-5 pt-4 border-t border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" /> Planos de Assinatura Ilimitada
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pague um valor fixo por mês e tenha cortes, barba e estilo ilimitados — com economia garantida.
            </p>
          </div>
          <button 
            onClick={() => onSelectTab('assinatura')}
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            Ver detalhes e benefícios <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <BillingAlerts {...billing} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLANOS.map((plano) => {
            const isCurrentPlan = subscription?.status === 'ativo' && (subscription.plan || '').toLowerCase() === plano.key;
            return (
              <div 
                key={plano.key}
                className={`p-6 rounded-2xl border bg-card/90 backdrop-blur-sm transition-all duration-300 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-lg relative overflow-hidden ${
                  plano.destaque 
                    ? 'border-primary shadow-primary/10 ring-1 ring-primary/40' 
                    : 'border-border/80 hover:border-primary/40'
                }`}
              >
                {plano.destaque && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow-md">
                    Mais Vendido
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg text-foreground tracking-tight">{plano.nome}</span>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-primary tracking-tight">R$ {formatPreco(plano.preco)}</span>
                    <span className="text-xs text-muted-foreground font-semibold">/mês</span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {plano.descricao}
                  </p>

                  <ul className="space-y-2 pt-2 border-t border-border/60 text-xs">
                    {plano.beneficios.map((beneficio, i) => (
                      <li key={i} className="flex items-center gap-2 text-foreground font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{beneficio}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-border/60">
                  {isCurrentPlan ? (
                    <div className="w-full py-3 bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 font-bold text-xs uppercase tracking-wider rounded-xl text-center flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Plano Atual Ativo
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onStartCheckout(plano.key)}
                      disabled={redirectingPlan === plano.key}
                      className="w-full bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer text-gold-glow flex items-center justify-center gap-2"
                    >
                      <Crown className="w-4 h-4" />
                      {redirectingPlan === plano.key ? 'Iniciando Checkout...' : `Assinar ${plano.nome}`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
