import { CheckCircle2 } from 'lucide-react';
import { PLAN_TIERS, planBadgeClass, planLabel } from '../plans.ts';
import { formatBRL } from '../format.ts';
import type { AssinanteVIP, AssinantesPorPlano } from '../plans.ts';

interface PlanosTabProps {
  assinantesVIP: AssinanteVIP[];
  assinantesPorPlano: AssinantesPorPlano[];
  assinantesOutrosPlanos: AssinanteVIP[];
}

export default function PlanosTab({ assinantesVIP, assinantesPorPlano, assinantesOutrosPlanos }: PlanosTabProps) {
  return (
            <div className="space-y-8">
              <div>
                <h2 className="font-normal text-2xl text-foreground tracking-tight">Configurar Planos</h2>
                <p className="text-muted-foreground text-xs mt-1">Acompanhe quem está assinado em cada plano recorrente e quem está com a renovação atrasada.</p>
              </div>

              {/* Planos de referência (configurados no checkout do cliente; não editáveis neste painel) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">Planos Configurados</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {PLAN_TIERS.map(tier => (
                    <div key={tier.key} className={`rounded-sm border bg-card overflow-hidden ${tier.borderClass}`}>
                      <div className="p-5 space-y-3">
                        <h5 className={`text-xs font-bold uppercase tracking-[0.2em] ${tier.textClass}`}>{tier.label}</h5>
                        <div className="text-2xl font-bold text-primary">
                          {formatBRL(tier.price)}<span className="text-xs text-muted-foreground font-normal">/mês</span>
                        </div>
                        <ul className="space-y-1.5 pt-2 border-t border-border">
                          {tier.features.map(feature => (
                            <li key={feature} className="flex items-center gap-2 text-xs text-foreground">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Cobrança recorrente no cartão via Stripe. A edição dos planos é feita no fluxo de checkout do cliente.</p>
              </div>

              {/* Resumo de assinantes por plano */}
              <div className={`grid grid-cols-1 sm:grid-cols-3 ${assinantesOutrosPlanos.length > 0 ? 'lg:grid-cols-4' : ''} gap-4`}>
                {assinantesPorPlano.map(({ tier, subs }) => {
                  const renovados = subs.filter(a => a.renovado).length;
                  const naoRenovados = subs.length - renovados;
                  return (
                    <div key={tier.key} className="p-4 bg-card border border-border rounded-sm space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs uppercase tracking-wider font-bold ${tier.textClass}`}>{tier.label}</span>
                        <h3 className="font-bold text-xl text-foreground">{subs.length}</h3>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-semibold">
                        <span className="text-emerald-600 dark:text-emerald-400">{renovados} renovado{renovados === 1 ? '' : 's'}</span>
                        <span className="text-red-600 dark:text-red-400">{naoRenovados} não renovado{naoRenovados === 1 ? '' : 's'}</span>
                      </div>
                    </div>
                  );
                })}
                {assinantesOutrosPlanos.length > 0 && (
                  <div className="p-4 bg-card border border-dashed border-border rounded-sm space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Outros / Legado</span>
                      <h3 className="font-bold text-xl text-foreground">{assinantesOutrosPlanos.length}</h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      <span className="text-emerald-600 dark:text-emerald-400">{assinantesOutrosPlanos.filter(a => a.renovado).length} renovado(s)</span>
                      <span className="text-red-600 dark:text-red-400">{assinantesOutrosPlanos.filter(a => !a.renovado).length} não renovado(s)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Lista de assinantes */}
              <div className="space-y-3">
                <h4 className="text-sm tracking-wide text-foreground font-semibold">Clientes Assinantes ({assinantesVIP.length})</h4>
                {assinantesVIP.length === 0 ? (
                  <div className="py-12 text-center bg-card border border-dashed border-border rounded-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Nenhum cliente assinou um plano ainda.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-sm border border-border bg-card">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-background border-b border-border text-muted-foreground font-semibold text-xs uppercase tracking-wider">
                          <th className="p-3">Cliente</th>
                          <th className="p-3">Plano</th>
                          <th className="p-3">Telefone</th>
                          <th className="p-3">Cartão</th>
                          <th className="p-3">Renova em</th>
                          <th className="p-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {assinantesVIP.map(({ cliente, subscription, renovado }) => (
                          <tr key={cliente.id} className="border-b border-border last:border-b-0">
                            <td className="p-3 font-semibold text-foreground">{cliente.nome}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider border ${planBadgeClass(subscription.plan || '')}`}>
                                {planLabel(subscription.plan || '')}
                              </span>
                            </td>
                            <td className="p-3 text-muted-foreground">{cliente.telefone}</td>
                            <td className="p-3 text-muted-foreground">
                              {subscription.card_brand ? `${subscription.card_brand} •••• ${subscription.card_last4}` : '—'}
                            </td>
                            <td className="p-3 text-muted-foreground">
                              {new Date(subscription.renews_at).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="p-3 text-right">
                              <span className={`px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider border ${
                                renovado
                                  ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                                  : 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40'
                              }`}>
                                {renovado ? 'Renovado' : 'Não Renovado'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
  );
}
