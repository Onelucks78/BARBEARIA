import React, { useCallback, useState } from 'react';
import type { Produto, Servico } from '../../../types.ts';
import { resizeImageToDataUrl, uploadImagem } from '../../../lib/imagem.ts';
import { adminApi } from '../api.ts';

interface UseCatalogDataOptions {
  setSuccessMsg: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  setSubmitting: (value: boolean) => void;
}

export interface NewServiceInput {
  nome: string;
  descricao: string;
  preco: string;
  duracao_minutos: string;
  imagem_url: string;
}

export interface NewProductInput {
  nome: string;
  descricao: string;
  preco: string;
  estoque: string;
  imagem_url: string;
}

export interface ServiceFormState {
  newService: NewServiceInput;
  setNewService: React.Dispatch<React.SetStateAction<NewServiceInput>>;
  editingServiceId: string | null;
  setEditingServiceId: React.Dispatch<React.SetStateAction<string | null>>;
  uploadingServiceImage: boolean;
  showServiceForm: boolean;
  setShowServiceForm: React.Dispatch<React.SetStateAction<boolean>>;
  handleServiceImageSelect: (file: File | undefined) => Promise<void>;
  handleSaveService: (e: React.FormEvent) => Promise<void>;
  handleEditServiceSelect: (s: Servico) => void;
  handleToggleServiceActive: (s: Servico) => Promise<void>;
}

export interface ProductFormState {
  newProduct: NewProductInput;
  setNewProduct: React.Dispatch<React.SetStateAction<NewProductInput>>;
  editingProductId: string | null;
  setEditingProductId: React.Dispatch<React.SetStateAction<string | null>>;
  uploadingProductImage: boolean;
  showProductForm: boolean;
  setShowProductForm: React.Dispatch<React.SetStateAction<boolean>>;
  handleProductImageSelect: (file: File | undefined) => Promise<void>;
  handleSaveProduct: (e: React.FormEvent) => Promise<void>;
  handleEditProductSelect: (p: Produto) => void;
  handleToggleProductActive: (p: Produto) => Promise<void>;
  handleAdjustStock: (p: Produto, delta: number) => Promise<void>;
}

export interface CatalogData {
  servicos: Servico[];
  produtos: Produto[];
  fetchServicos: () => void;
  fetchProdutos: () => void;
  serviceForm: ServiceFormState;
  productForm: ProductFormState;
}

/**
 * Catálogo do painel: serviços e produtos (estoque, vitrine e soft delete).
 * O Financeiro usa a lista de produtos para vincular venda de item.
 */
export function useCatalogData({
  setSuccessMsg,
  setErrorMsg,
  setSubmitting
}: UseCatalogDataOptions): CatalogData {
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);

  const [newService, setNewService] = useState<NewServiceInput>({ nome: '', descricao: '', preco: '', duracao_minutos: '45', imagem_url: '' });
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [uploadingServiceImage, setUploadingServiceImage] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);

  const [newProduct, setNewProduct] = useState<NewProductInput>({ nome: '', descricao: '', preco: '', estoque: '10', imagem_url: '' });
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [uploadingProductImage, setUploadingProductImage] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);

  const fetchServicos = useCallback(() => {
    adminApi.servicos()
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setServicos(data))
      .catch(err => console.error('Serviços:', err));
  }, []);

  const fetchProdutos = useCallback(() => {
    adminApi.produtos()
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setProdutos(data))
      .catch(err => console.error('Produtos:', err));
  }, []);

  // Image upload helpers (Serviços/Produtos): redimensiona no canvas do navegador antes de subir pro Supabase Storage
  const handleServiceImageSelect = async (file: File | undefined) => {
    if (!file) return;
    setUploadingServiceImage(true);
    setErrorMsg('');
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      const url = await uploadImagem(dataUrl, 'servicos');
      setNewService(prev => ({ ...prev, imagem_url: url }));
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingServiceImage(false);
    }
  };

  const handleProductImageSelect = async (file: File | undefined) => {
    if (!file) return;
    setUploadingProductImage(true);
    setErrorMsg('');
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      const url = await uploadImagem(dataUrl, 'produtos');
      setNewProduct(prev => ({ ...prev, imagem_url: url }));
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingProductImage(false);
    }
  };

  // CRUD Actions: SERVICES
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const isEditing = !!editingServiceId;
      const url = isEditing ? `/api/admin/servicos/${editingServiceId}` : '/api/admin/servicos';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await adminApi.request(url, {
        method,
        body: {
          nome: newService.nome,
          descricao: newService.descricao,
          preco: Number(newService.preco),
          duracao_minutos: Number(newService.duracao_minutos),
          ...(newService.imagem_url ? { imagem_url: newService.imagem_url } : {})
        }
      });

      if (!res.ok) throw new Error('Erro ao salvar serviço.');
      setSuccessMsg(isEditing ? 'Serviço atualizado com sucesso.' : 'Novo serviço adicionado.');
      setNewService({ nome: '', descricao: '', preco: '', duracao_minutos: '45', imagem_url: '' });
      setEditingServiceId(null);
      setShowServiceForm(false);
      fetchServicos();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditServiceSelect = (s: Servico) => {
    setEditingServiceId(s.id);
    setNewService({
      nome: s.nome,
      descricao: s.descricao,
      preco: String(s.preco),
      duracao_minutos: String(s.duracao_minutos),
      imagem_url: s.imagem_url
    });
    setShowServiceForm(true);
    setTimeout(() => document.getElementById('service-form-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  // Flip service active flag (soft delete)
  const handleToggleServiceActive = async (s: Servico) => {
    try {
      const res = await adminApi.request(`/api/admin/servicos/${s.id}`, {
        method: 'PATCH',

        body: { ativo: !s.ativo }
      });
      if (!res.ok) throw new Error('Erro ao desativar.');
      fetchServicos();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // CRUD Actions: PRODUCTS
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const isEditing = !!editingProductId;
      const url = isEditing ? `/api/admin/produtos/${editingProductId}` : '/api/admin/produtos';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await adminApi.request(url, {
        method,
        body: {
          nome: newProduct.nome,
          descricao: newProduct.descricao,
          preco: Number(newProduct.preco),
          estoque: Number(newProduct.estoque),
          ...(newProduct.imagem_url ? { imagem_url: newProduct.imagem_url } : {})
        }
      });

      if (!res.ok) throw new Error('Erro ao criar ou atualizar produto.');
      setSuccessMsg(isEditing ? 'Preços e estoques atualizados com sucesso.' : 'Novo cosmético cadastrado.');
      setNewProduct({ nome: '', descricao: '', preco: '', estoque: '10', imagem_url: '' });
      setEditingProductId(null);
      setShowProductForm(false);
      fetchProdutos();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProductSelect = (p: Produto) => {
    setEditingProductId(p.id);
    setNewProduct({
      nome: p.nome,
      descricao: p.descricao,
      preco: String(p.preco),
      estoque: String(p.estoque),
      imagem_url: p.imagem_url
    });
    setShowProductForm(true);
    setTimeout(() => document.getElementById('product-form-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const handleToggleProductActive = async (p: Produto) => {
    try {
      const res = await adminApi.request(`/api/admin/produtos/${p.id}`, {
        method: 'PATCH',

        body: { ativo: !p.ativo }
      });
      if (!res.ok) throw new Error('Erro técnico ao arquivar produto.');
      fetchProdutos();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleAdjustStock = async (p: Produto, delta: number) => {
    const newStock = Math.max(0, p.estoque + delta);
    try {
      const res = await adminApi.request(`/api/admin/produtos/${p.id}`, {
        method: 'PATCH',
        body: { estoque: newStock }
      });
      if (!res.ok) throw new Error('Erro ao ajustar estoque.');
      fetchProdutos();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  return {
    servicos,
    produtos,
    fetchServicos,
    fetchProdutos,
    serviceForm: {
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
    },
    productForm: {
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
    }
  };
}
