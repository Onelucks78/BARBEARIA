import React, { useCallback, useEffect, useState } from 'react';
import type { Bloqueio, Expediente } from '../../../types.ts';
import { getLocalDateString } from '../format.ts';
import { adminApi } from '../api.ts';

interface UseConfiguracoesDataOptions {
  setSuccessMsg: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  setSubmitting: (value: boolean) => void;
}

export interface NewBlockInput {
  data: string;
  hora_inicio: string;
  hora_fim: string;
  motivo: string;
  // '' = bloqueio da barbearia inteira (feriado); UUID = folga de um barbeiro.
  profissional_id: string;
}

export interface Configuracoes {
  expedientes: Expediente[];
  bloqueios: Bloqueio[];
}

export interface ConfiguracoesFormState {
  newBlock: NewBlockInput;
  setNewBlock: React.Dispatch<React.SetStateAction<NewBlockInput>>;
  defaultIntervalStart: string;
  setDefaultIntervalStart: React.Dispatch<React.SetStateAction<string>>;
  defaultIntervalEnd: string;
  setDefaultIntervalEnd: React.Dispatch<React.SetStateAction<string>>;
  batchStart: string;
  setBatchStart: React.Dispatch<React.SetStateAction<string>>;
  batchEnd: string;
  setBatchEnd: React.Dispatch<React.SetStateAction<string>>;
  selectedConfigProfissionalId: string;
  setSelectedConfigProfissionalId: React.Dispatch<React.SetStateAction<string>>;
  handleUpdateExpediente: (id: string, fields: any) => Promise<void>;
  handleApplyDefaultInterval: () => Promise<void>;
  handleSaveBlock: (e: React.FormEvent) => Promise<void>;
  handleDeleteBlock: (id: string) => Promise<void>;
}

export interface ConfiguracoesData {
  configuracoes: Configuracoes | null;
  fetchConfiguracoes: () => void;
  configForm: ConfiguracoesFormState;
}

/**
 * Escala de expediente (por dia e por barbeiro) e bloqueios de grade.
 * Os formulários em lote aplicam o mesmo horário a todos os dias.
 */
export function useConfiguracoesData({
  setSuccessMsg,
  setErrorMsg,
  setSubmitting
}: UseConfiguracoesDataOptions): ConfiguracoesData {
  const [configuracoes, setConfiguracoes] = useState<Configuracoes | null>(null);
  const [newBlock, setNewBlock] = useState<NewBlockInput>({ data: '', hora_inicio: '', hora_fim: '', motivo: '', profissional_id: '' });

  const [defaultIntervalStart, setDefaultIntervalStart] = useState('12:00');
  const [defaultIntervalEnd, setDefaultIntervalEnd] = useState('13:00');
  const [batchStart, setBatchStart] = useState('08:00');
  const [batchEnd, setBatchEnd] = useState('20:00');
  const [selectedConfigProfissionalId, setSelectedConfigProfissionalId] = useState<string>('all');

  // Initialize dates
  useEffect(() => {
    const todayStr = getLocalDateString();
    setNewBlock(prev => ({ ...prev, data: todayStr }));
  }, []);

  const fetchConfiguracoes = useCallback(() => {
    adminApi.configuracoes()
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setConfiguracoes(data))
      .catch(err => console.error('Configurações:', err));
  }, []);

  // Configuration actions: Expedientes & Bloqueios
  const handleUpdateExpediente = async (id: string, fields: any) => {
    try {
      const res = await adminApi.request(`/api/admin/expedientes/${id}`, {
        method: 'PATCH',

        body: fields
      });
      if (!res.ok) throw new Error('Não foi possível atualizar turno.');
      setSuccessMsg('Escala de expediente atualizada.');
      fetchConfiguracoes();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleApplyDefaultInterval = async () => {
    if (!batchStart || !batchEnd) {
      setErrorMsg('Por favor, informe a hora de abertura e de fechamento.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const bodyPayload: any = {
        hora_inicio: batchStart,
        hora_fim: batchEnd,
        intervalo_inicio: defaultIntervalStart || null,
        intervalo_fim: defaultIntervalEnd || null
      };
      if (selectedConfigProfissionalId !== 'all') {
        bodyPayload.profissional_id = selectedConfigProfissionalId;
      }
      const queryParam = selectedConfigProfissionalId !== 'all' ? `?profissional_id=${encodeURIComponent(selectedConfigProfissionalId)}` : '';
      const res = await adminApi.request(`/api/admin/expedientes/intervalo-padrao${queryParam}`, {
        method: 'POST',
        body: bodyPayload
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Não foi possível atualizar a escala.');
      }
      setSuccessMsg('Escala de expediente atualizada para todos os dias com sucesso!');
      fetchConfiguracoes();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await adminApi.request('/api/admin/bloqueios', {
        method: 'POST',

        body: {
          data: newBlock.data,
          hora_inicio: newBlock.hora_inicio || null,
          hora_fim: newBlock.hora_fim || null,
          motivo: newBlock.motivo,
          // Sem barbeiro o bloqueio é da casa (feriado, fecha para todos).
          profissional_id: newBlock.profissional_id || null
        }
      });

      if (!res.ok) throw new Error('Erro ao registrar bloqueio de horário.');
      setSuccessMsg('Bloqueio de horários inserido na agenda.');
      setNewBlock(prev => ({
        data: getLocalDateString(),
        hora_inicio: '',
        hora_fim: '',
        motivo: '',
        // Preserva o alvo para não transformar a próxima folga em feriado.
        profissional_id: prev.profissional_id
      }));
      fetchConfiguracoes();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBlock = async (id: string) => {
    try {
      const res = await adminApi.request(`/api/admin/bloqueios/${id}`, {
        method: 'DELETE',

      });
      if (!res.ok) throw new Error('Erro ao demover bloqueio.');
      setSuccessMsg('Grade de bloqueios liberada.');
      fetchConfiguracoes();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  return {
    configuracoes,
    fetchConfiguracoes,
    configForm: {
      newBlock,
      setNewBlock,
      defaultIntervalStart,
      setDefaultIntervalStart,
      defaultIntervalEnd,
      setDefaultIntervalEnd,
      batchStart,
      setBatchStart,
      batchEnd,
      setBatchEnd,
      selectedConfigProfissionalId,
      setSelectedConfigProfissionalId,
      handleUpdateExpediente,
      handleApplyDefaultInterval,
      handleSaveBlock,
      handleDeleteBlock
    }
  };
}
