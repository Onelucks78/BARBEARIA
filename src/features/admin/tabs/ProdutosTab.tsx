import { Plus, Save, Upload, Loader2, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Label } from '@/components/ui/label.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import { Badge } from '@/components/ui/badge.tsx';
import { formatBRL } from '../format.ts';
import type { Produto } from '../../../types.ts';
import type { ProductFormState } from '../hooks/useCatalogData.ts';

interface ProdutosTabProps {
  produtos: Produto[];
  submitting: boolean;
  productForm: ProductFormState;
}

export default function ProdutosTab({ produtos, submitting, productForm }: ProdutosTabProps) {
  const {
    newProduct,
    setNewProduct,
    editingProductId,
    setEditingProductId,
    uploadingProductImage,
    showProductForm,
    setShowProductForm,
    handleProductImageSelect,
    handleSaveProduct,
    handleEditProductSelect,
    handleToggleProductActive,
    handleAdjustStock
  } = productForm;

  return (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-normal text-2xl text-foreground tracking-tight">Gestão de Produtos / Estoque</h2>
                  <p className="text-muted-foreground text-xs mt-1">Exponha pomadas e shampoos na vitrine e modifique as unidades de estoque</p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    if (showProductForm) {
                      setEditingProductId(null);
                      setNewProduct({ nome: '', descricao: '', preco: '', estoque: '10', imagem_url: '' });
                    }
                    setShowProductForm(v => !v);
                  }}
                  className="shrink-0"
                >
                  <Plus className="w-4 h-4" /> {showProductForm ? 'Fechar' : 'Novo Produto'}
                </Button>
              </div>

              {/* Product Form */}
              {showProductForm && (
              <form id="product-form-anchor" onSubmit={handleSaveProduct} className="bg-card p-6 rounded-lg border border-border grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground mb-2">
                    {editingProductId ? 'Modificar Estoque / Descrição' : 'Cadastrar Novo Item'}
                  </h4>
                </div>

                <div className="space-y-1.5">
                  <Label>Nome do cosmético</Label>
                  <Input
                    type="text"
                    required
                    value={newProduct.nome}
                    onChange={(e) => setNewProduct({ ...newProduct, nome: e.target.value })}
                    placeholder="Ex: Cera Modeladora Molhada"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Preço de venda (R$)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.preco}
                    onChange={(e) => setNewProduct({ ...newProduct, preco: e.target.value })}
                    placeholder="Ex: 40.00"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Unidades em estoque</Label>
                  <Input
                    type="number"
                    required
                    value={newProduct.estoque}
                    onChange={(e) => setNewProduct({ ...newProduct, estoque: e.target.value })}
                    placeholder="Ex: 10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Foto do produto</Label>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-sm bg-background border border-border overflow-hidden shrink-0 flex items-center justify-center">
                      {newProduct.imagem_url ? (
                        <img src={newProduct.imagem_url} className="w-full h-full object-cover" />
                      ) : (
                        <Upload className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <label className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 border border-dashed border-border rounded-sm text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground transition ${uploadingProductImage ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}>
                      {uploadingProductImage ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Enviando...</>
                      ) : (
                        <><Upload className="w-3.5 h-3.5" /> {newProduct.imagem_url ? 'Trocar imagem' : 'Enviar imagem'}</>
                      )}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={uploadingProductImage}
                        onChange={(e) => handleProductImageSelect(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <Label>Especificações e volumetria</Label>
                  <Textarea
                    rows={2}
                    value={newProduct.descricao}
                    onChange={(e) => setNewProduct({ ...newProduct, descricao: e.target.value })}
                    placeholder="Ex: Efeito molhado, brilho intenso com óleo de coco protetor. 150g."
                  />
                </div>

                <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-border">
                  {editingProductId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingProductId(null);
                        setNewProduct({ nome: '', descricao: '', preco: '', estoque: '10', imagem_url: '' });
                        setShowProductForm(false);
                      }}
                    >
                      Cancelar
                    </Button>
                  )}
                  <Button type="submit" disabled={submitting}>
                    <Save className="w-4 h-4" /> {editingProductId ? 'Atualizar Cosmos' : 'Adicionar Cosmético'}
                  </Button>
                </div>
              </form>
              )}

              {/* Product showcase grid + stock control */}
              <div className="space-y-3">
                <h4 className="text-sm tracking-wide text-foreground font-semibold">Vitrine & Estoque ({produtos.length})</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {produtos.map(p => (
                    <div
                      key={p.id}
                      className={`group rounded-sm border overflow-hidden transition-all ${
                        p.ativo ? 'border-border bg-card hover:border-primary/40' : 'border-border bg-card/40 opacity-60'
                      }`}
                    >
                      <div className="aspect-video w-full bg-background overflow-hidden">
                        <img src={p.imagem_url} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-sans font-semibold text-foreground text-sm">{p.nome}</h5>
                          <Badge
                            className={`shrink-0 text-xs uppercase tracking-wider font-bold ${
                              p.ativo
                                ? 'bg-primary/10 text-primary border border-primary/25'
                                : 'bg-card text-muted-foreground border border-border'
                            }`}
                          >
                            {p.ativo ? 'Exibido' : 'Oculto'}
                          </Badge>
                        </div>
                        {p.descricao && (
                          <p className="text-xs text-muted-foreground line-clamp-2">{p.descricao}</p>
                        )}
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-bold text-xl text-primary">{formatBRL(p.preco)}</span>
                          <Badge
                            className={`text-xs uppercase tracking-wider font-bold ${
                              p.estoque <= 3
                                ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40'
                                : 'bg-card text-muted-foreground border border-border'
                            }`}
                          >
                            {p.estoque <= 3 ? 'Estoque baixo' : `${p.estoque} un.`}
                          </Badge>
                        </div>

                        {/* Quick stock adjust */}
                        <div className="flex items-center justify-center gap-3 py-1">
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(p, -1)}
                            disabled={p.estoque <= 0}
                            className="p-1.5 border border-border rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-bold text-sm text-foreground w-10 text-center">{p.estoque} un.</span>
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(p, 1)}
                            className="p-1.5 border border-border rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground transition cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-border">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleEditProductSelect(p)}
                          >
                            Modificar
                          </Button>
                          <Button
                            type="button"
                            variant={p.ativo ? 'ghost' : 'secondary'}
                            size="sm"
                            className="flex-1"
                            onClick={() => handleToggleProductActive(p)}
                          >
                            {p.ativo ? 'Ocultar' : 'Exibir'}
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
