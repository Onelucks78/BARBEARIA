import { Plus, Search, Save } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Button } from '@/components/ui/button.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Label } from '@/components/ui/label.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import { Badge } from '@/components/ui/badge.tsx';
import { PLAN_TIERS, planBadgeClass, planLabel } from '../plans.ts';
import { getWhatsAppLink } from '../format.ts';
import { emailEDeTelefone } from '@/lib/telefone.ts';
import type { Cliente } from '../../../types.ts';
import type { AssinanteVIP } from '../plans.ts';
import type { ClientesFormState, LinkPagamento } from '../hooks/useClientesData.ts';

interface ClientesTabProps {
  clientes: Cliente[];
  submitting: boolean;
  clientForm: ClientesFormState;
  assinantesVIP: AssinanteVIP[];
  linkPagamento: LinkPagamento | null;
  gerandoLink: boolean;
  setSuccessMsg: (msg: string) => void;
}

export default function ClientesTab({
  clientes,
  submitting,
  clientForm,
  assinantesVIP,
  linkPagamento,
  gerandoLink,
  setSuccessMsg
}: ClientesTabProps) {
  const {
    newClient,
    setNewClient,
    editingClientId,
    setEditingClientId,
    showClientForm,
    setShowClientForm,
    clientSearchQuery,
    setClientSearchQuery,
    handleSaveClient,
    handleEditClientSelect,
    handleToggleClientActive,
    handleGerarLinkPagamento,
    handleRedefinirSenhaCliente,
    handleDeleteClient
  } = clientForm;

  return (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-normal text-2xl text-foreground tracking-tight">Cadastro de Clientes</h2>
                  <p className="text-muted-foreground text-xs mt-1">Crie prontuários, registre limitações térmicas, químicas ou de preferência de cada cliente</p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    if (showClientForm) {
                      setEditingClientId(null);
                      setNewClient({ nome: '', telefone: '', email: '', data_nascimento: '', observacoes: '', senha: '' });
                    }
                    setShowClientForm(v => !v);
                  }}
                  className="shrink-0"
                >
                  <Plus className="w-4 h-4" /> {showClientForm ? 'Fechar' : 'Novo Cliente'}
                </Button>
              </div>

              {/* Client Form */}
              {showClientForm && (
              <form onSubmit={handleSaveClient} className="bg-card p-6 rounded-lg border border-border grid grid-cols-1 md:grid-cols-2 gap-5" id="client-form-anchor">
                <div className="md:col-span-2">
                  <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground mb-2">
                    {editingClientId ? 'Atualizar Observações Técnicas' : 'Inserir Nova Ficha ao prontuário'}
                  </h4>
                </div>

                <div className="space-y-1.5">
                  <Label>Nome</Label>
                  <Input
                    type="text"
                    required
                    value={newClient.nome}
                    onChange={(e) => setNewClient({ ...newClient, nome: e.target.value })}
                    placeholder="Nome completo do cliente"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Telefone / Celular</Label>
                  <Input
                    type="tel"
                    required
                    value={newClient.telefone}
                    onChange={(e) => setNewClient({ ...newClient, telefone: e.target.value })}
                    placeholder="Ex: (11) 98765-1234"
                  />
                </div>

                {!editingClientId && (
                  <div className="space-y-1.5">
                    <Label>Senha de acesso ao app (opcional)</Label>
                    <Input
                      type="text"
                      value={newClient.senha}
                      onChange={(e) => setNewClient({ ...newClient, senha: e.target.value })}
                      placeholder="Mínimo 6 caracteres"
                      minLength={6}
                    />
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      Combine a senha com o cliente. Ele entra no app com o telefone e essa senha.
                      Deixe em branco para só criar a ficha, sem login.
                    </p>
                  </div>
                )}

                {/* O e-mail some quando há senha: o cliente com login por telefone precisa
                    ter clientes.email igual ao e-mail sintético, senão o webhook do Stripe
                    não acha a ficha e o cliente paga sem virar VIP. */}
                {!newClient.senha && (
                  <div className="space-y-1.5">
                    <Label>E-mail (opcional)</Label>
                    <Input
                      type="email"
                      value={newClient.email}
                      onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                      placeholder="cliente@exemplo.com"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label>Data de nascimento (opcional)</Label>
                  <Input
                    type="date"
                    value={newClient.data_nascimento}
                    onChange={(e) => setNewClient({ ...newClient, data_nascimento: e.target.value })}
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <Label>Observações técnicas do Barbeiro</Label>
                  <Textarea
                    rows={1}
                    value={newClient.observacoes}
                    onChange={(e) => setNewClient({ ...newClient, observacoes: e.target.value })}
                    placeholder="Preferências, pomadas, degradê, etc..."
                  />
                </div>

                <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-border">
                  {editingClientId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingClientId(null);
                        setNewClient({ nome: '', telefone: '', email: '', data_nascimento: '', observacoes: '', senha: '' });
                        setShowClientForm(false);
                      }}
                    >
                      Cancelar
                    </Button>
                  )}
                  <Button type="submit" disabled={submitting}>
                    <Save className="w-4 h-4" /> {editingClientId ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                  </Button>
                </div>
              </form>
              )}

              {/* Clients database list */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h4 className="text-sm tracking-wide text-foreground font-semibold">Histórico de Prontuários ({clientes.length})</h4>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      type="text"
                      value={clientSearchQuery}
                      onChange={(e) => setClientSearchQuery(e.target.value)}
                      placeholder="Buscar por nome ou telefone..."
                      className="pl-8"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {clientes
                    .filter(c => {
                      const query = clientSearchQuery.trim().toLowerCase();
                      if (!query) return true;
                      const digitsQuery = query.replace(/\D/g, '');
                      const matchesName = c.nome.toLowerCase().includes(query);
                      const matchesPhone = digitsQuery.length > 0 && c.telefone.replace(/\D/g, '').includes(digitsQuery);
                      return matchesName || matchesPhone;
                    })
                    .map(c => {
                    const vipEntry = assinantesVIP.find(a => a.cliente.id === c.id);
                    return (
                    <div 
                      key={c.id} 
                      onClick={() => {
                        handleEditClientSelect(c);
                        const formAnchor = document.getElementById('client-form-anchor');
                        if (formAnchor) {
                          formAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }}
                      className="p-4 bg-card border border-border rounded-sm hover:border-primary transition-all flex flex-col justify-between space-y-3 cursor-pointer group"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap justify-between items-start gap-x-3 gap-y-1.5">
                          <div className="flex min-w-0 items-center gap-3">
                            {/* Profile Image Circular Avatar */}
                            <div className="w-10 h-10 rounded-full bg-background border border-border group-hover:border-primary overflow-hidden shrink-0 flex items-center justify-center transition">
                              {c.foto_url ? (
                                <img src={c.foto_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <span className="text-xs text-muted-foreground group-hover:text-primary font-bold">
                                  {c.nome ? c.nome.charAt(0).toUpperCase() : 'C'}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-sans font-bold text-foreground text-sm group-hover:text-primary transition flex flex-wrap items-center gap-1.5 break-words">
                                <span className="min-w-0 break-words">{c.nome}</span>
                                {vipEntry && (
                                  <Badge
                                    className={`text-xs uppercase tracking-wider font-bold ${
                                      vipEntry.renovado
                                        ? planBadgeClass(vipEntry.subscription.plan || '')
                                        : 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40'
                                    }`}
                                  >
                                    {vipEntry.renovado ? planLabel(vipEntry.subscription.plan || '') : `${planLabel(vipEntry.subscription.plan || '')} vencido`}
                                  </Badge>
                                )}
                                {/* Cliente com login por telefone não recebe e-mail do Stripe
                                    avisando cartão recusado. Esta tarja é o único aviso que
                                    o barbeiro tem de mensalidade perdida. */}
                                {vipEntry?.subscription.pendencia && (
                                  <Badge className="text-xs uppercase tracking-wider font-bold bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-900/40">
                                    Pagamento falhou
                                  </Badge>
                                )}
                              </h5>
                              <p className="text-xs text-muted-foreground uppercase tracking-wider break-words">
                                {emailEDeTelefone(c.email) ? c.telefone : (c.email || 'Sem e-mail')}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 whitespace-nowrap text-xs bg-background text-primary border border-border px-2 py-0.5 rounded-sm uppercase tracking-[0.05em]">
                            Cadastro: {c.created_at ? new Date(c.created_at).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR')}
                          </span>
                        </div>

                        <div className="text-xs text-muted-foreground space-y-1 pl-1 border-l-2 border-border">
                          <p className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">WhatsApp:</span>
                            <a
                              href={getWhatsAppLink(c.telefone)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                            >
                              <FaWhatsapp size={12} /> {c.telefone}
                            </a>
                          </p>
                          {/* E-mail sintético (login por telefone) não é mostrado:
                              é identificador interno, não um contato do cliente. */}
                          {c.email && !emailEDeTelefone(c.email) && (
                            <p className="flex items-center gap-1.5 min-w-0">
                              <span className="text-muted-foreground">E-mail:</span>
                              <span className="text-muted-foreground min-w-0 break-words">{c.email}</span>
                            </p>
                          )}
                          {emailEDeTelefone(c.email) && (
                            <p className="flex items-center gap-1.5">
                              <span className="text-muted-foreground">Acesso ao app:</span>
                              <span className="text-muted-foreground">entra pelo telefone</span>
                            </p>
                          )}
                        </div>

                        {c.observacoes && (
                          <div className="text-xs text-muted-foreground bg-muted border border-border p-2.5 rounded-sm whitespace-pre-line break-words leading-relaxed">
                            "{c.observacoes}"
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 pt-2 border-t border-border" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-wrap gap-2">
                          {PLAN_TIERS.map(tier => (
                            <Button
                              key={tier.key}
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={gerandoLink}
                              onClick={() => handleGerarLinkPagamento(c, tier.key)}
                            >
                              Cobrar {tier.label}
                            </Button>
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleRedefinirSenhaCliente(c)}
                          >
                            Redefinir senha
                          </Button>
                        </div>

                        {linkPagamento?.clienteId === c.id && (
                          <div className="space-y-2 bg-muted border border-border p-2.5 rounded-sm">
                            <p className="text-[10px] text-muted-foreground break-all">{linkPagamento.url}</p>
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  navigator.clipboard.writeText(linkPagamento.url);
                                  setSuccessMsg('Link copiado.');
                                }}
                              >
                                Copiar link
                              </Button>
                              <a
                                href={`${getWhatsAppLink(c.telefone)}?text=${encodeURIComponent(
                                  `Olá ${c.nome}! Segue o link para ativar seu plano: ${linkPagamento.url}`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <Button type="button" size="sm" variant="outline">
                                  Mandar no WhatsApp
                                </Button>
                              </a>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-border" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            handleEditClientSelect(c);
                            const formAnchor = document.getElementById('client-form-anchor');
                            if (formAnchor) {
                              formAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                          }}
                          className="bg-background hover:bg-primary text-muted-foreground hover:text-black px-3 py-1 border border-border hover:border-transparent rounded-sm text-xs font-bold transition cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleClientActive(c)}
                          className="bg-background hover:bg-accent text-muted-foreground hover:text-orange-400 px-2.5 py-1 border border-border rounded-sm text-xs font-bold transition cursor-pointer"
                        >
                          Arquivar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClient(c)}
                          className="bg-background hover:bg-red-100 dark:bg-red-950/40 text-muted-foreground hover:text-red-600 dark:text-red-400 px-2.5 py-1 border border-border hover:border-red-200 dark:border-red-900/30 rounded-sm text-xs font-bold transition cursor-pointer"
                        >
                          Deletar
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            </div>
  );
}
