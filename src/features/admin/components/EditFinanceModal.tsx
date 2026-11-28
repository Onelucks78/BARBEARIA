import React from 'react';
import type { CategoriaFinanceira } from '../../../types.ts';
import type { EditFinanceFormState } from '../hooks/useFinanceiroData.ts';

interface EditFinanceModalProps {
  editingFinanceId: string | null;
  setEditingFinanceId: React.Dispatch<React.SetStateAction<string | null>>;
  handleSaveEditFinance: (e: React.FormEvent) => Promise<void>;
  editFinanceForm: EditFinanceFormState;
  setEditFinanceForm: React.Dispatch<React.SetStateAction<EditFinanceFormState>>;
  categoriasFinanceiras: CategoriaFinanceira[];
  submitting: boolean;
}

export default function EditFinanceModal({
  editingFinanceId,
  setEditingFinanceId,
  handleSaveEditFinance,
  editFinanceForm,
  setEditFinanceForm,
  categoriasFinanceiras,
  submitting
}: EditFinanceModalProps) {
  if (!editingFinanceId) return null;
  return (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-card border border-border p-6 rounded-md w-full max-w-md shadow-2xl relative space-y-4">
            <h3 className="text-lg tracking-wide text-primary font-bold">Editar Movimentação Financeira</h3>
            
            <form onSubmit={handleSaveEditFinance} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-muted-foreground block">Tipo</label>
                <select
                  value={editFinanceForm.tipo}
                  onChange={(e) => setEditFinanceForm({...editFinanceForm, tipo: e.target.value as any})}
                  className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-sm focus:border-primary focus:outline-none"
                >
                  <option value="entrada">Entrada (Receita)</option>
                  <option value="saida">Saída (Despesa)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground block">Data</label>
                <input
                  type="date"
                  required
                  value={editFinanceForm.data}
                  onChange={(e) => setEditFinanceForm({...editFinanceForm, data: e.target.value})}
                  className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground block">Descrição (opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: Aluguel da sala"
                  value={editFinanceForm.descricao}
                  onChange={(e) => setEditFinanceForm({...editFinanceForm, descricao: e.target.value})}
                  className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-sm font-sans focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground block">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0.01"
                  placeholder="0.00"
                  value={editFinanceForm.valor}
                  onChange={(e) => setEditFinanceForm({...editFinanceForm, valor: e.target.value})}
                  className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground block">Categoria</label>
                <select
                  value={editFinanceForm.categoria}
                  onChange={(e) => setEditFinanceForm({...editFinanceForm, categoria: e.target.value})}
                  className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-sm focus:border-primary focus:outline-none bg-background"
                >
                  {categoriasFinanceiras.filter(c => c.tipo === editFinanceForm.tipo).map(cat => (
                    <option key={cat.id} value={cat.nome}>{cat.nome}</option>
                  ))}
                  {categoriasFinanceiras.filter(c => c.tipo === editFinanceForm.tipo).length === 0 && (
                    <option value="Serviços">Serviços</option>
                  )}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground block">Forma de Pagamento</label>
                <select
                  value={editFinanceForm.forma_pagamento}
                  onChange={(e) => setEditFinanceForm({...editFinanceForm, forma_pagamento: e.target.value as any})}
                  className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-sm focus:border-primary focus:outline-none"
                >
                  <option value="pix">PIX</option>
                  <option value="dinheiro">Dinheiro</option>
                  <option value="cartao">Cartão de Crédito/Débito</option>
                  <option value="outro">Outro</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingFinanceId(null)}
                  className="px-4 py-2 bg-card border border-border text-muted-foreground rounded-sm hover:bg-muted transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-primary text-primary-foreground font-bold rounded-sm hover:bg-primary/80 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
  );
}
