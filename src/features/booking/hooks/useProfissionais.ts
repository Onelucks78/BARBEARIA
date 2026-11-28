import { useEffect, useState } from 'react';
import { Profissional } from '../../../types.ts';

/**
 * Carrega os barbeiros da barbearia a partir de /api/profissionais.
 */
export function useProfissionais() {
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);

  useEffect(() => {
    fetch('/api/profissionais')
      .then(res => res.ok ? res.json() : [])
      .then((data: Profissional[]) => {
        setProfissionais(data);
      })
      .catch(() => setProfissionais([]));
  }, []);

  return { profissionais };
}
