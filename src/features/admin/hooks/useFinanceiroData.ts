import React, { useCallback, useEffect, useState } from 'react';
import type { CategoriaFinanceira, LancamentoFinanceiro } from '../../../types.ts';
import { getLocalDateString } from '../format.ts';
import { adminApi } from '../api.ts';

interface UseFinanceiroDataOptions {
  filtroProfissional: string;
  setSuccessMsg: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  setSubmitting: (value: boolean) => void;
  // Lançamentos mexem no saldo do Balanço, então o dashboard recarrega junto.
  fetchDashboard: () => void;
}

export interface NewLaunchInput {
  tipo: string;
  descricao: string;
  valor: string;
  categoria: string;
  forma_pagamento: string;
  data: string;
  produto_id: string;
  profissional_id: string;
}

export interface EditFinanceFormState {
  tipo: string;
  descricao: string;
  valor: string;
  categoria: string;
  forma_pagamento: string;
  data: string;
}

export interface FinanceiroFormState {
  newLaunch: NewLaunchInput;
  setNewLaunch: React.Dispatch<React.SetStateAction<NewLaunchInput>>;
  showFinanceForm: boolean;
  setShowFinanceForm: React.Dispatch<React.SetStateAction<boolean>>;
  editingFinanceId: string | null;
  setEditingFinanceId: React.Dispatch<React.SetStateAction<string | null>>;
  editFinanceForm: EditFinanceFormState;
  setEditFinanceForm: React.Dispatch<React.SetStateAction<EditFinanceFormState>>;
  setIsCategoryModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  filterCategory: string;
  setFilterCategory: React.Dispatch<React.SetStateAction<string>>;
  filterFinanceStartDate: string;
  setFilterFinanceStartDate: React.Dispatch<React.SetStateAction<string>>;
  filterFinanceEndDate: string;
  setFilterFinanceEndDate: React.Dispatch<React.SetStateAction<string>>;
  financeCurrentPage: number;
  setFinanceCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  logsPerPage: number;
  handleSaveFinanceLaunch: (e: React.FormEvent) => Promise<void>;
  handleDeleteFinance: (id: string) => Promise<void>;
  handleEditFinanceClick: (f: LancamentoFinanceiro) => void;
  handleSaveEditFinance: (e: React.FormEvent) => Promise<void>;
}

export interface CategoryFormState {
  isCategoryModalOpen: boolean;
  setIsCategoryModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  newCategoryName: string;
  setNewCategoryName: React.Dispatch<React.SetStateAction<string>>;
  newCategoryType: 'entrada' | 'saida';
  setNewCategoryType: React.Dispatch<React.SetStateAction<'entrada' | 'saida'>>;
  editingCategoryId: string | null;
  setEditingCategoryId: React.Dispatch<React.SetStateAction<string | null>>;
  editingCategoryName: string;
  setEditingCategoryName: React.Dispatch<React.SetStateAction<string>>;
  editingCategoryType: 'entrada' | 'saida';
  setEditingCategoryType: React.Dispatch<React.SetStateAction<'entrada' | 'saida'>>;
  handleCreateCategory: (e: React.FormEvent) => Promise<void>;
  handleUpdateCategory: (e: React.FormEvent) => Promise<void>;
  handleDeleteCategory: (id: string) => Promise<void>;
}

export interface FinanceiroData {
  financeiro: LancamentoFinanceiro[];
  categoriasFinanceiras: CategoriaFinanceira[];
  fetchFinanceiro: () => void;
  fetchCategorias: () => void;
  financeiroForm: FinanceiroFormState;
  categoryForm: CategoryFormState;
}

/**
 * Fluxo de caixa: lançamentos, categorias e os filtros de data/categoria da
 * listagem. O modal de lançamento é global (abre pelo Header em qualquer aba).
 */
export function useFinanceiroData({
  filtroProfissional,
  setSuccessMsg,
  setErrorMsg,
  setSubmitting,
  fetchDashboard
}: UseFinanceiroDataOptions): FinanceiroData {
  const [financeiro, setFinanceiro] = useState<LancamentoFinanceiro[]>([]);
  const [categoriasFinanceiras, setCategoriasFinanceiras] = useState<CategoriaFinanceira[]>([]);

  const [newLaunch, setNewLaunch] = useState<NewLaunchInput>({ tipo: 'entrada', descricao: '', valor: '', categoria: '', forma_pagamento: 'pix', data: '', produto_id: '', profissional_id: '' });
  const [editingFinanceId, setEditingFinanceId] = useState<string | null>(null);
  const [showFinanceForm, setShowFinanceForm] = useState(false);
  const [editFinanceForm, setEditFinanceForm] = useState<EditFinanceFormState>({ tipo: 'entrada', descricao: '', valor: '', categoria: 'Serviços', forma_pagamento: 'pix', data: '' });

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState<'entrada' | 'saida'>('entrada');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [editingCategoryType, setEditingCategoryType] = useState<'entrada' | 'saida'>('entrada');

  // Filters & Pagination for Fluxo de Caixa listing
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterFinanceStartDate, setFilterFinanceStartDate] = useState<string>('');
  const [filterFinanceEndDate, setFilterFinanceEndDate] = useState<string>('');
  const [financeCurrentPage, setFinanceCurrentPage] = useState(1);
  const logsPerPage = 40;

  // Initialize dates
  useEffect(() => {
    const todayStr = getLocalDateString();
    setNewLaunch(prev => ({ ...prev, data: todayStr }));
  }, []);

  const fetchFinanceiro = useCallback(() => {
    adminApi.financeiro(filtroProfissional)
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setFinanceiro(data))
      .catch(err => console.error('Financeiro:', err));
  }, [filtroProfissional]);

  const fetchCategorias = useCallback(() => {
    adminApi.categorias()
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setCategoriasFinanceiras(data))
      .catch(err => console.error('Categorias:', err));
  }, []);

  // Set default category when type transitions
  useEffect(() => {
    const list = categoriasFinanceiras.filter(c => c.tipo === newLaunch.tipo);
    if (list.length > 0) {
      setNewLaunch(prev => ({ ...prev, categoria: list[0].nome }));
    } else {
      setNewLaunch(prev => ({ ...prev, categoria: '' }));
    }
  }, [newLaunch.tipo, categoriasFinanceiras]);

  // Financial additions
  const handleSaveFinanceLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fallbackCategoria = categoriasFinanceiras.find(c => c.tipo === newLaunch.tipo)?.nome || 'Geral';
      const numericValor = Number(String(newLaunch.valor).replace(',', '.'));
      const launchPayload: any = {
        ...newLaunch,
        descricao: newLaunch.descricao.trim() || (newLaunch.tipo === 'entrada' ? 'entrada' : 'saída'),
        valor: isNaN(numericValor) ? 0 : numericValor,
        categoria: newLaunch.categoria || fallbackCategoria
      };
      if (!launchPayload.produto_id) {
        delete launchPayload.produto_id;
      }
      // '' vira null: lançamento da casa. Produto é sempre da casa.
      launchPayload.profissional_id = launchPayload.produto_id
        ? null
        : (launchPayload.profissional_id || null);
      const res = await adminApi.request('/api/admin/financeiro', {
        method: 'POST',
        body: launchPayload
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Erro ao registrar fluxo financeiro.');
      }

      setSuccessMsg('Lançamento registrado de forma definitiva no livro-caixa.');
      const firstEntradaCat = categoriasFinanceiras.find(c => c.tipo === 'entrada')?.nome || '';
      setNewLaunch({
        tipo: 'entrada',
        descricao: '',
        valor: '',
        categoria: firstEntradaCat,
        forma_pagamento: 'pix',
        data: getLocalDateString(),
        produto_id: '',
        profissional_id: ''
      });
      setShowFinanceForm(false);
      fetchFinanceiro();
      fetchDashboard();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFinance = async (id: string) => {
    if (!window.confirm('Tem certeza de que deseja excluir este lançamento do faturamento ativo? Ele continuará registrado como histórico no fluxo de caixa.')) return;
    try {
      const res = await adminApi.request(`/api/admin/financeiro/${id}`, {
        method: 'DELETE',

      });
      if (!res.ok) throw new Error('Falha ao excluir lançamento.');
      setSuccessMsg('Lançamento removido e armazenado como histórico no fluxo de caixa.');
      fetchFinanceiro();
      fetchDashboard();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleEditFinanceClick = (f: LancamentoFinanceiro) => {
    setEditingFinanceId(f.id);
    setEditFinanceForm({
      tipo: f.tipo,
      descricao: f.descricao,
      valor: String(f.valor),
      categoria: f.categoria,
      forma_pagamento: f.forma_pagamento as any,
      data: f.data
    });
  };

  const handleSaveEditFinance = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await adminApi.request(`/api/admin/financeiro/${editingFinanceId}`, {
        method: 'PATCH',

        body: {
          tipo: editFinanceForm.tipo,
          descricao: editFinanceForm.descricao.trim() || (editFinanceForm.tipo === 'entrada' ? 'entrada' : 'saída'),
          valor: Number(editFinanceForm.valor),
          categoria: editFinanceForm.categoria,
          forma_pagamento: editFinanceForm.forma_pagamento,
          data: editFinanceForm.data
        }
      });
      if (!res.ok) throw new Error('Falha ao salvar as alterações do lançamento.');
      setSuccessMsg('Lançamento financeiro editado com sucesso.');
      setEditingFinanceId(null);
      fetchFinanceiro();
      fetchDashboard();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Categories Operations
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setSubmitting(true);
    try {
      const res = await adminApi.request('/api/admin/categorias-financeiras', {
        method: 'POST',

        body: { nome: newCategoryName.trim(), tipo: newCategoryType }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Falha ao criar categoria.');
      }
      setSuccessMsg('Categoria criada com sucesso!');
      setNewCategoryName('');
      fetchCategorias();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategoryName.trim() || !editingCategoryId) return;
    setSubmitting(true);
    try {
      const res = await adminApi.request(`/api/admin/categorias-financeiras/${editingCategoryId}`, {
        method: 'PATCH',

        body: { nome: editingCategoryName.trim(), tipo: editingCategoryType }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Falha ao atualizar categoria.');
      }
      setSuccessMsg('Categoria atualizada com sucesso!');
      setEditingCategoryId(null);
      setEditingCategoryName('');
      fetchCategorias();
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao atualizar categoria');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Deseja realmente excluir esta categoria? Os lançamentos existentes que a utilizam não serão alterados, mas ela não estará disponível para novos lançamentos.')) return;
    try {
      const res = await adminApi.request(`/api/admin/categorias-financeiras/${id}`, {
        method: 'DELETE',

      });
      if (!res.ok) throw new Error('Falha ao excluir categoria.');
      setSuccessMsg('Categoria excluída com sucesso.');
      fetchCategorias();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  return {
    financeiro,
    categoriasFinanceiras,
    fetchFinanceiro,
    fetchCategorias,
    financeiroForm: {
      newLaunch,
      setNewLaunch,
      showFinanceForm,
      setShowFinanceForm,
      editingFinanceId,
      setEditingFinanceId,
      editFinanceForm,
      setEditFinanceForm,
      setIsCategoryModalOpen,
      filterCategory,
      setFilterCategory,
      filterFinanceStartDate,
      setFilterFinanceStartDate,
      filterFinanceEndDate,
      setFilterFinanceEndDate,
      financeCurrentPage,
      setFinanceCurrentPage,
      logsPerPage,
      handleSaveFinanceLaunch,
      handleDeleteFinance,
      handleEditFinanceClick,
      handleSaveEditFinance
    },
    categoryForm: {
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
    }
  };
}
