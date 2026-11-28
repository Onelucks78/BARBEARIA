import React, { useCallback, useState } from 'react';
import type { Cliente } from '../../../types.ts';
import { adminApi } from '../api.ts';

interface UseClientesDataOptions {
  setSuccessMsg: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  setSubmitting: (value: boolean) => void;
}

export interface NewClientInput {
  nome: string;
  telefone: string;
  email: string;
  data_nascimento: string;
  observacoes: string;
  senha: string;
}

export interface LinkPagamento {
  clienteId: string;
  url: string;
}

export interface ClientesFormState {
  newClient: NewClientInput;
  setNewClient: React.Dispatch<React.SetStateAction<NewClientInput>>;
  editingClientId: string | null;
  setEditingClientId: React.Dispatch<React.SetStateAction<string | null>>;
  showClientForm: boolean;
  setShowClientForm: React.Dispatch<React.SetStateAction<boolean>>;
  clientSearchQuery: string;
  setClientSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  handleSaveClient: (e: React.FormEvent) => Promise<void>;
  handleEditClientSelect: (c: Cliente) => void;
  handleToggleClientActive: (c: Cliente) => Promise<void>;
  handleGerarLinkPagamento: (c: Cliente, planId: string) => Promise<void>;
  handleRedefinirSenhaCliente: (c: Cliente) => Promise<void>;
  handleDeleteClient: (c: Cliente) => Promise<void>;
}

export interface ClientesData {
  clientes: Cliente[];
  fetchClientes: () => void;
  clientForm: ClientesFormState;
  linkPagamento: LinkPagamento | null;
  gerandoLink: boolean;
}

/**
 * Fichas de clientes: CRUD, arquivamento, redefinição de senha e link de
 * pagamento dos planos. A assinatura VIP vive dentro de Cliente.observacoes.
 */
export function useClientesData({
  setSuccessMsg,
  setErrorMsg,
  setSubmitting
}: UseClientesDataOptions): ClientesData {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [newClient, setNewClient] = useState<NewClientInput>({ nome: '', telefone: '', email: '', data_nascimento: '', observacoes: '', senha: '' });
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [showClientForm, setShowClientForm] = useState(false);
  const [linkPagamento, setLinkPagamento] = useState<LinkPagamento | null>(null);
  const [gerandoLink, setGerandoLink] = useState(false);
  const [clientSearchQuery, setClientSearchQuery] = useState('');

  const fetchClientes = useCallback(() => {
    adminApi.clientes()
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setClientes(data))
      .catch(err => console.error('Clientes:', err));
  }, []);

  // CRUD Actions: CLIENTES
  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const isEditing = !!editingClientId;
      const url = isEditing ? `/api/admin/clientes/${editingClientId}` : '/api/admin/clientes';
      const method = isEditing ? 'PATCH' : 'POST';

      // A senha só existe na criação: para editar, o painel usa a rota de redefinir senha.
      const { senha, ...semSenha } = newClient;
      const payload = (!isEditing && senha) ? newClient : semSenha;

      const res = await adminApi.request(url, {
        method,
        body: payload
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao cuidar do cadastro de cliente.');
      }
      setSuccessMsg(isEditing ? 'Ficha técnica do cliente atualizada.' : 'Cliente fidelizado com sucesso.');
      setNewClient({ nome: '', telefone: '', email: '', data_nascimento: '', observacoes: '', senha: '' });
      setEditingClientId(null);
      setShowClientForm(false);
      fetchClientes();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClientSelect = (c: Cliente) => {
    setEditingClientId(c.id);
    setNewClient({
      nome: c.nome,
      telefone: c.telefone,
      email: c.email || '',
      data_nascimento: c.data_nascimento || '',
      observacoes: c.observacoes || '',
      senha: ''
    });
    setShowClientForm(true);
  };

  const handleToggleClientActive = async (c: Cliente) => {
    try {
      const res = await adminApi.request(`/api/admin/clientes/${c.id}`, {
        method: 'PATCH',

        body: { ativo: false } // soft archive
      });
      if (!res.ok) throw new Error('Não foi possível arquivar a ficha do cliente.');
      setSuccessMsg('Ficha arquivada com sucesso.');
      fetchClientes();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleGerarLinkPagamento = async (c: Cliente, planId: string) => {
    setGerandoLink(true);
    setLinkPagamento(null);
    try {
      const res = await adminApi.request(`/api/admin/clientes/${c.id}/link-pagamento`, {
        method: 'POST',
        body: { planId }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não foi possível gerar o link.');
      setLinkPagamento({ clienteId: c.id, url: data.url });
      setSuccessMsg('Link de pagamento pronto. Copie ou mande no WhatsApp.');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setGerandoLink(false);
    }
  };

  const handleRedefinirSenhaCliente = async (c: Cliente) => {
    const nova = window.prompt(`Nova senha para ${c.nome} (mínimo 6 caracteres):`);
    if (!nova) return;
    if (nova.length < 6) {
      setErrorMsg('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    try {
      const res = await adminApi.request(`/api/admin/clientes/${c.id}/redefinir-senha`, {
        method: 'POST',
        body: { senha: nova }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não foi possível redefinir a senha.');
      setSuccessMsg(`Senha de ${c.nome} atualizada. Avise o cliente.`);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteClient = async (c: Cliente) => {
    if (!window.confirm(`Tem certeza que deseja deletar o cliente "${c.nome}" permanentemente?`)) return;
    try {
      const res = await adminApi.request(`/api/admin/clientes/${c.id}`, {
        method: 'DELETE',

      });
      if (!res.ok) throw new Error('Não foi possível deletar o cliente.');
      setSuccessMsg('Cliente deletado permanentemente.');
      fetchClientes();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  return {
    clientes,
    fetchClientes,
    clientForm: {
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
    },
    linkPagamento,
    gerandoLink
  };
}
