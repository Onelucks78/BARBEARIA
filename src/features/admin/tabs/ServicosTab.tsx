import { Plus, Save, Upload, Loader2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Label } from '@/components/ui/label.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import { Badge } from '@/components/ui/badge.tsx';
import { formatBRL } from '../format.ts';
import type { Servico } from '../../../types.ts';
import type { ServiceFormState } from '../hooks/useCatalogData.ts';

interface ServicosTabProps {
  servicos: Servico[];
  submitting: boolean;
  serviceForm: ServiceFormState;
}

export default function ServicosTab({ servicos, submitting, serviceForm }: ServicosTabProps) {
  const {
    newService,
    setNewService,
    editingServiceId,
    setEditingServiceId,
    uploadingServiceImage,
    showServiceForm,
    setShowServiceForm,
    handleServiceImageSelect,
    handleSaveService,
    handleEditServiceSelect,
    handleToggleServiceActive
  } = serviceForm;

  return (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-normal text-2xl text-foreground tracking-tight">Catálogo de Serviços</h2>
                  <p className="text-muted-foreground text-xs mt-1">Crie e edite preços, descrições e durações dos serviços no site público</p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    if (showServiceForm) {
                      setEditingServiceId(null);
                      setNewService({ nome: '', descricao: '', preco: '', duracao_minutos: '45', imagem_url: '' });
                    }
                    setShowServiceForm(v => !v);
                  }}
                  className="shrink-0"
                >
                  <Plus className="w-4 h-4" /> {showServiceForm ? 'Fechar' : 'Novo Serviço'}
                </Button>
              </div>

              {/* Service Form */}
              {showServiceForm && (
              <form id="service-form-anchor" onSubmit={handleSaveService} className="bg-card p-6 rounded-lg border border-border grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground mb-2">
                    {editingServiceId ? 'Modificar Serviço Existente' : 'Cadastrar Novo Serviço'}
                  </h4>
                </div>

                <div className="space-y-1.5">
                  <Label>Nome do serviço</Label>
                  <Input
                    type="text"
                    required
                    value={newService.nome}
                    onChange={(e) => setNewService({ ...newService, nome: e.target.value })}
                    placeholder="Ex: Alinhamento de Cavanhaque"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Preço cobrado (R$)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    required
                    value={newService.preco}
                    onChange={(e) => setNewService({ ...newService, preco: e.target.value })}
                    placeholder="Ex: 35.00"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Duração (minutos)</Label>
                  <Input
                    type="number"
                    required
                    value={newService.duracao_minutos}
                    onChange={(e) => setNewService({ ...newService, duracao_minutos: e.target.value })}
                    placeholder="Ex: 30"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Foto do serviço</Label>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-sm bg-background border border-border overflow-hidden shrink-0 flex items-center justify-center">
                      {newService.imagem_url ? (
                        <img src={newService.imagem_url} className="w-full h-full object-cover" />
                      ) : (
                        <Upload className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <label className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 border border-dashed border-border rounded-sm text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground transition ${uploadingServiceImage ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}>
                      {uploadingServiceImage ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Enviando...</>
                      ) : (
                        <><Upload className="w-3.5 h-3.5" /> {newService.imagem_url ? 'Trocar imagem' : 'Enviar imagem'}</>
                      )}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={uploadingServiceImage}
                        onChange={(e) => handleServiceImageSelect(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <Label>Descrição comercial do serviço</Label>
                  <Textarea
                    rows={2}
                    value={newService.descricao}
                    onChange={(e) => setNewService({ ...newService, descricao: e.target.value })}
                    placeholder="Escreva detalhes adicionais sobre o atendimento, café incluso, etc..."
                  />
                </div>

                <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-border">
                  {editingServiceId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingServiceId(null);
                        setNewService({ nome: '', descricao: '', preco: '', duracao_minutos: '45', imagem_url: '' });
                        setShowServiceForm(false);
                      }}
                    >
                      Cancelar Edição
                    </Button>
                  )}
                  <Button type="submit" disabled={submitting}>
                    <Save className="w-4 h-4" /> {editingServiceId ? 'Salvar Alteração' : 'Adicionar Serviço'}
                  </Button>
                </div>
              </form>
              )}

              {/* Service showcase grid for admin control */}
              <div className="space-y-3">
                <h4 className="text-sm tracking-wide text-foreground font-semibold">Vitrine de Serviços ({servicos.length})</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {servicos.map(s => (
                    <div
                      key={s.id}
                      className={`group rounded-sm border overflow-hidden transition-all ${
                        s.ativo ? 'border-border bg-card hover:border-primary/40' : 'border-border bg-card/40 opacity-60'
                      }`}
                    >
                      <div className="aspect-video w-full bg-background overflow-hidden">
                        <img src={s.imagem_url} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-sans font-semibold text-foreground text-sm">{s.nome}</h5>
                          <Badge
                            className={`shrink-0 text-xs uppercase tracking-wider font-bold ${
                              s.ativo
                                ? 'bg-primary/10 text-primary border border-primary/25'
                                : 'bg-card text-muted-foreground border border-border'
                            }`}
                          >
                            {s.ativo ? 'Ativo' : 'Inativo'}
                          </Badge>
                        </div>
                        {s.descricao && (
                          <p className="text-xs text-muted-foreground line-clamp-2">{s.descricao}</p>
                        )}
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-bold text-xl text-primary">{formatBRL(s.preco)}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {s.duracao_minutos} min
                          </span>
                        </div>
                        <div className="flex gap-2 pt-2 border-t border-border">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleEditServiceSelect(s)}
                          >
                            Editar
                          </Button>
                          <Button
                            type="button"
                            variant={s.ativo ? 'ghost' : 'secondary'}
                            size="sm"
                            className="flex-1"
                            onClick={() => handleToggleServiceActive(s)}
                          >
                            {s.ativo ? 'Desativar' : 'Ativar'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
  );
}
