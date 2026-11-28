import React from 'react';
import { authedFetch } from '../../../lib/supabase.ts';

interface LoggedClient {
  nome: string;
  email: string;
  telefone: string;
  foto_url?: string;
}

interface UseVisitorProfileParams {
  loggedClient: LoggedClient | null;
  onClientLogin: (client: any) => void;
  onRegistrationSaved: () => void;
  bookingsVisible: boolean;
}

/**
 * Estado de perfil do visitante: agendamentos do cliente logado, campos do
 * formulário de registro e upload de foto por arrastar/soltar.
 */
export function useVisitorProfile({
  loggedClient,
  onClientLogin,
  onRegistrationSaved,
  bookingsVisible
}: UseVisitorProfileParams) {
  // Tabs for user profile popover
  const [clientBookings, setClientBookings] = React.useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = React.useState(false);

  // Drag and drop states for photo upload
  const [isDragging, setIsDragging] = React.useState(false);

  // Profile edit form fields
  const [editNome, setEditNome] = React.useState('');
  const [editTelefone, setEditTelefone] = React.useState('');
  const [editFoto, setEditFoto] = React.useState('');

  // Fetch client bookings by email & phone
  // MORPH-004: o servidor agora exige login (identidade vem do JWT). Visitante
  // sem sessão não lista agendamentos antigos de terceiros.
  const fetchClientBookings = React.useCallback(async () => {
    if (!loggedClient) return;
    setLoadingBookings(true);
    try {
      const q = new URLSearchParams();
      if (loggedClient.email) q.append('email', loggedClient.email);
      if (loggedClient.telefone) q.append('telefone', loggedClient.telefone.replace(/\D/g, ''));

      const res = await authedFetch(`/api/agendamentos/cliente?${q.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setClientBookings(data);
      } else {
        console.error('Erro ao buscar agendamentos:', res.status);
        setClientBookings([]);
      }
    } catch (err) {
      console.error("Error fetching client agendamentos:", err);
      setClientBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }, [loggedClient]);

  // Load bookings when popup or central modal is opened or updated
  React.useEffect(() => {
    if (loggedClient && bookingsVisible) {
      fetchClientBookings();
    }
  }, [loggedClient, bookingsVisible, fetchClientBookings]);

  // Drag-and-drop mechanics
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setEditFoto(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  React.useEffect(() => {
    if (loggedClient) {
      setEditNome(loggedClient.nome);
      setEditTelefone(loggedClient.telefone);
      setEditFoto(loggedClient.foto_url || '');
    } else {
      setEditNome('');
      setEditTelefone('');
      setEditFoto('');
      setClientBookings([]);
    }
  }, [loggedClient]);

  const handleSaveNewRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedClient) return;
    try {
      const telefoneDigits = editTelefone.replace(/\D/g, '');
      // O servidor identifica o cliente pelo JWT — não enviamos e-mail.
      const res = await authedFetch('/api/cliente/perfil', {
        method: 'POST',
        body: {
          nome: editNome,
          telefone: telefoneDigits,
          foto_url: editFoto
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.profile) {
          const updated = {
            nome: data.profile.nome,
            email: data.profile.email,
            telefone: data.profile.telefone,
            foto_url: data.profile.foto_url || ''
          };
          onClientLogin(updated);
          try { localStorage.setItem('logged_client', JSON.stringify(updated)); } catch {}
          onRegistrationSaved();
        }
      }
    } catch (err) {
      console.error("Error creating new registration on server:", err);
    }
  };

  return {
    clientBookings,
    loadingBookings,
    fetchClientBookings,
    isDragging,
    editNome,
    setEditNome,
    editTelefone,
    setEditTelefone,
    editFoto,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileChange,
    handleSaveNewRegistration
  };
}
