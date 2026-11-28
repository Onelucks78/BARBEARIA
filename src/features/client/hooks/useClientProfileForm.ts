import React, { useEffect, useState } from 'react';
import { authedFetch } from '../../../lib/supabase.ts';

interface LoggedClient {
  nome: string;
  email: string;
  telefone: string;
  foto_url?: string;
  observacoes?: string;
}

interface UseClientProfileFormParams {
  loggedClient: LoggedClient;
  onProfileUpdate: (client: any) => void;
}

/**
 * Formulário "Meus Dados": sincroniza com o cliente logado e salva no servidor.
 */
export function useClientProfileForm({ loggedClient, onProfileUpdate }: UseClientProfileFormParams) {
  // Profile Form States
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Synchronize profile inputs with loggedClient prop
  useEffect(() => {
    if (loggedClient) {
      setProfileName(loggedClient.nome);
      setProfilePhone(loggedClient.telefone);
    }
  }, [loggedClient]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSaveSuccess(false);
    try {
      // O servidor identifica o cliente pelo JWT — não enviamos e-mail.
      const res = await authedFetch('/api/cliente/perfil', {
        method: 'POST',
        body: {
          nome: profileName,
          telefone: profilePhone.replace(/\D/g, ''),
          observacoes: loggedClient.observacoes
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.profile) {
          onProfileUpdate(data.profile);
          setProfileSaveSuccess(true);
          setTimeout(() => setProfileSaveSuccess(false), 2500);
        }
      } else {
        setProfileError('Erro ao atualizar perfil.');
      }
    } catch (err) {
      setProfileError('Erro de conexão ao salvar.');
    }
  };

  return {
    profileName,
    setProfileName,
    profilePhone,
    setProfilePhone,
    profileSaveSuccess,
    profileError,
    handleUpdateProfile
  };
}
