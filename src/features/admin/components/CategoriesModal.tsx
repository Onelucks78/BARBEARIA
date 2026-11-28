import type { CategoriaFinanceira } from '../../../types.ts';
import type { CategoryFormState } from '../hooks/useFinanceiroData.ts';

interface CategoriesModalProps {
  categoryForm: CategoryFormState;
  categoriasFinanceiras: CategoriaFinanceira[];
  submitting: boolean;
}

export default function CategoriesModal({ categoryForm, categoriasFinanceiras, submitting }: CategoriesModalProps) {
  const {
    isCategoryModalOpen,
    setIsCategoryModalOpen,
    newCategoryName,
    setNewCategoryName,
    newCategoryType,
    setNewCategoryType,
    editingCategoryId,
    setEditingCategoryId,
    editingCategoryName,
    setEditingCategoryName,
    editingCategoryType,
    setEditingCategoryType,
    handleCreateCategory,
    handleUpdateCategory,
    handleDeleteCategory
  } = categoryForm;

  if (!isCategoryModalOpen) return null;
  return (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[101] flex items-center justify-center p-4">
          <div className="bg-card border border-border p-6 rounded-md w-full max-w-lg shadow-2xl relative space-y-5 animate-fade-in text-foreground">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="text-lg tracking-wide text-primary font-bold">Ajustes de Categorias Financeiras</h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-muted-foreground hover:text-muted-foreground font-bold transition text-sm cursor-pointer"
              >
                ✕ Fechar
              </button>
            </div>

            {/* Form to create/add a category */}
            <form onSubmit={handleCreateCategory} className="bg-background p-4 border border-border rounded-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Nova Categoria</h4>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6 space-y-1">
                  <span className="text-xs text-muted-foreground block">Nome da Categoria:</span>
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Ex: Aluguel da Sala, Café, Venda de Pomada"
                    className="w-full bg-card border border-border text-xs px-3 py-2 text-foreground rounded-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4 space-y-1">
                  <span className="text-xs text-muted-foreground block">Natureza:</span>
                  <select
                    value={newCategoryType}
                    onChange={(e) => setNewCategoryType(e.target.value as any)}
                    className="w-full bg-card border border-border text-xs px-2 py-2 text-foreground rounded-sm focus:border-primary focus:outline-none"
                  >
                    <option value="entrada">Entrada (Ganhos)</option>
                    <option value="saida">Saída (Despesas)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary/80 text-black font-bold text-xs py-2 rounded-sm transition cursor-pointer"
                  >
                    Criar
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Categorias Cadastradas</h4>
              
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 text-xs">
                {categoriasFinanceiras.map(c => (
                  <div key={c.id} className="p-2 border border-border bg-card rounded-sm flex items-center justify-between gap-3">
                    {editingCategoryId === c.id ? (
                      <form onSubmit={handleUpdateCategory} className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          required
                          value={editingCategoryName}
                          onChange={(e) => setEditingCategoryName(e.target.value)}
                          className="flex-1 bg-card border border-border p-1 rounded-sm text-foreground text-xs"
                        />
                        <select
                          value={editingCategoryType}
                          onChange={(e) => setEditingCategoryType(e.target.value as any)}
                          className="bg-card border border-border p-1 rounded-sm text-foreground text-xs"
                        >
                          <option value="entrada">Entrada</option>
                          <option value="saida">Saída</option>
                        </select>
                        <button type="submit" className="text-emerald-600 dark:text-emerald-400 hover:dark:text-emerald-300 font-bold px-1 transition text-xs">Salvar</button>
                        <button type="button" onClick={() => setEditingCategoryId(null)} className="text-muted-foreground hover:text-muted-foreground px-1 text-xs">X</button>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className={`inline-block w-2, h-2 w-2 rounded-full ${c.tipo === 'entrada' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                          <span className="font-bold text-foreground">{c.nome}</span>
                          <span className={`text-xs px-1 rounded-sm uppercase tracking-wider ${
                            c.tipo === 'entrada' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30' : 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30'
                          }`}>
                            {c.tipo}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategoryId(c.id);
                              setEditingCategoryName(c.nome);
                              setEditingCategoryType(c.tipo);
                            }}
                            className="text-muted-foreground hover:text-primary transition text-xs"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(c.id)}
                            className="text-red-600 dark:text-red-400 hover:dark:text-red-300 transition text-xs"
                          >
                            Excluir
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="px-4 py-2 bg-card text-muted-foreground border border-border rounded-sm hover:bg-accent hover:text-foreground transition text-xs cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
  );
}
