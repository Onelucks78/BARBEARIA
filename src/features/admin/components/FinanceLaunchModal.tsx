import React from 'react';
import { AnimatePresence } from 'motion/react';
import { Plus, X, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Label } from '@/components/ui/label.tsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.tsx';
import type { CategoriaFinanceira, Profissional } from '../../../types.ts';
import type { NewLaunchInput } from '../hooks/useFinanceiroData.ts';

interface FinanceLaunchModalProps {
  showFinanceForm: boolean;
  setShowFinanceForm: React.Dispatch<React.SetStateAction<boolean>>;
  newLaunch: NewLaunchInput;
  setNewLaunch: React.Dispatch<React.SetStateAction<NewLaunchInput>>;
  categoriasFinanceiras: CategoriaFinanceira[];
  profissionais: Profissional[];
  submitting: boolean;
  handleSaveFinanceLaunch: (e: React.FormEvent) => Promise<void>;
}

export default function FinanceLaunchModal({
  showFinanceForm,
  setShowFinanceForm,
  newLaunch,
  setNewLaunch,
  categoriasFinanceiras,
  profissionais,
  submitting,
  handleSaveFinanceLaunch
}: FinanceLaunchModalProps) {
  return (
        <AnimatePresence>
          {showFinanceForm && (
            <div 
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
              onClick={() => setShowFinanceForm(false)}
            >
              <div 
                className="relative w-full max-w-xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden text-foreground space-y-5 p-6"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                      <Plus className="w-5 h-5 text-primary" /> Registrar Movimentação Financeira
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Digite o valor e os detalhes do lançamento para atualizar o saldo instantaneamente
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFinanceForm(false)}
                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition cursor-pointer"
                    aria-label="Fechar"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Form */}
                <form onSubmit={handleSaveFinanceLaunch} className="space-y-5">
                  {/* Tipo toggle — Entrada vs Saída */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      id="finance-type-entrada"
                      type="button"
                      onClick={() => {
                        setNewLaunch({ ...newLaunch, tipo: 'entrada' });
                        setTimeout(() => (document.getElementById('finance-valor') as HTMLInputElement)?.focus(), 50);
                      }}
                      className={`py-3 rounded-xl font-bold text-sm tracking-wide border-2 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        newLaunch.tipo === 'entrada'
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-900/30'
                          : 'bg-background border-border text-muted-foreground hover:border-emerald-600 hover:text-emerald-500'
                      }`}
                    >
                      <TrendingUp className="w-4 h-4" /> ENTRADA (Receita)
                    </button>
                    <button
                      id="finance-type-saida"
                      type="button"
                      onClick={() => {
                        setNewLaunch({ ...newLaunch, tipo: 'saida' });
                        setTimeout(() => (document.getElementById('finance-valor') as HTMLInputElement)?.focus(), 50);
                      }}
                      className={`py-3 rounded-xl font-bold text-sm tracking-wide border-2 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        newLaunch.tipo === 'saida'
                          ? 'bg-red-600 border-red-600 text-white shadow-md shadow-red-900/30'
                          : 'bg-background border-border text-muted-foreground hover:border-red-500 hover:text-red-500'
                      }`}
                    >
                      <TrendingDown className="w-4 h-4" /> SAÍDA (Despesa)
                    </button>
                  </div>

                  {/* Valor em destaque absoluto - autoFocus */}
                  <div className="space-y-1.5">
                    <Label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Valor (R$)</Label>
                    <div className="relative">
                      <span
                        className={`absolute left-4 top-1/2 -translate-y-1/2 font-extrabold text-3xl select-none pointer-events-none ${
                          newLaunch.tipo === 'entrada' ? 'text-emerald-500' : 'text-red-500'
                        }`}
                      >
                        R$
                      </span>
                      <input
                        id="finance-valor"
                        type="text"
                        inputMode="decimal"
                        required
                        autoFocus
                        value={newLaunch.valor}
                        onChange={(e) => {
                          let inputVal = e.target.value;
                          inputVal = inputVal.replace('.', ',');
                          const parts = inputVal.split(',');
                          if (parts.length > 2) return;
                          const integerPart = parts[0].replace(/[^0-9]/g, '');
                          let decimalPart = parts[1] !== undefined ? parts[1].replace(/[^0-9]/g, '').slice(0, 2) : undefined;
                          
                          if (decimalPart !== undefined) {
                            setNewLaunch({ ...newLaunch, valor: `${integerPart},${decimalPart}` });
                          } else {
                            setNewLaunch({ ...newLaunch, valor: integerPart });
                          }
                        }}
                        onBlur={() => {
                          if (!newLaunch.valor) return;
                          if (!newLaunch.valor.includes(',')) {
                            setNewLaunch({ ...newLaunch, valor: `${newLaunch.valor},00` });
                          } else {
                            const [int, dec] = newLaunch.valor.split(',');
                            const paddedDec = (dec || '').padEnd(2, '0');
                            setNewLaunch({ ...newLaunch, valor: `${int || '0'},${paddedDec}` });
                          }
                        }}
                        placeholder="0,00"
                        className="w-full pl-16 pr-4 py-4 text-3xl font-extrabold rounded-xl border border-border bg-background outline-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/30 text-foreground"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Descrição (opcional)</Label>
                      <Input
                        type="text"
                        value={newLaunch.descricao}
                        onChange={(e) => setNewLaunch({ ...newLaunch, descricao: e.target.value })}
                        placeholder="Ex: Compra de golas higiênicas"
                        className="rounded-xl"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Categoria</Label>
                      <Select value={newLaunch.categoria} onValueChange={(v) => v && setNewLaunch({ ...newLaunch, categoria: v as string })}>
                        <SelectTrigger className="w-full rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categoriasFinanceiras.filter(c => c.tipo === newLaunch.tipo).map(cat => (
                            <SelectItem key={cat.id} value={cat.nome}>{cat.nome}</SelectItem>
                          ))}
                          {categoriasFinanceiras.filter(c => c.tipo === newLaunch.tipo).length === 0 && (
                            <SelectItem value="Serviços">Serviços</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Forma de Pagamento</Label>
                      <Select value={newLaunch.forma_pagamento} onValueChange={(v) => v && setNewLaunch({ ...newLaunch, forma_pagamento: v as any })}>
                        <SelectTrigger className="w-full rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dinheiro">Dinheiro</SelectItem>
                          <SelectItem value="pix">Pix</SelectItem>
                          <SelectItem value="cartao">Cartão de débito/crédito</SelectItem>
                          <SelectItem value="outro">Outro método</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Data</Label>
                      <Input
                        type="date"
                        required
                        value={newLaunch.data}
                        onChange={(e) => setNewLaunch({ ...newLaunch, data: e.target.value })}
                        className="rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Barbeiro receptor / pagador */}
                  {profissionais.filter(p => p.ativo).length > 1 && (
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">
                        {newLaunch.tipo === 'entrada' ? 'Venda de qual barbeiro?' : 'Despesa de qual barbeiro?'}
                      </Label>
                      <Select
                        value={newLaunch.profissional_id || 'casa'}
                        onValueChange={(v) => setNewLaunch({ ...newLaunch, profissional_id: v === 'casa' ? '' : (v as string) })}
                      >
                        <SelectTrigger className="w-full rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="casa">Barbearia (Sem barbeiro específico)</SelectItem>
                          {profissionais.filter(p => p.ativo).map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="pt-2 border-t border-border flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowFinanceForm(false)}
                      className="w-1/3 py-3 rounded-xl text-xs uppercase font-bold cursor-pointer"
                    >
                      Cancelar
                    </Button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`w-2/3 py-3 rounded-xl font-bold text-sm tracking-wide text-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-md ${
                        newLaunch.tipo === 'entrada'
                          ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30'
                          : 'bg-red-600 hover:bg-red-500 shadow-red-900/30'
                      }`}
                    >
                      {submitting ? 'Salvando...' : newLaunch.tipo === 'entrada' ? '↑ Confirmar Entrada' : '↓ Confirmar Saída'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </AnimatePresence>
  );
}
