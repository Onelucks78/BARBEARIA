// server/data/seed/operacao.ts
// Expediente, bloqueios e categorias financeiras iniciais do fallback JSON.

import type { Expediente, Bloqueio, CategoriaFinanceira } from '../../../src/types.ts';

export const seedExpedientes: Expediente[] = [
  {
    id: 'ex-0',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    dia_semana: 0, // Domingo
    hora_inicio: '09:00',
    hora_fim: '13:00',
    intervalo_inicio: null,
    intervalo_fim: null,
    ativo: false, // Inativo no domingo por padrão!
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'ex-1',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    dia_semana: 1, // Segunda
    hora_inicio: '09:00',
    hora_fim: '19:00',
    intervalo_inicio: '12:00',
    intervalo_fim: '13:30',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'ex-2',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    dia_semana: 2, // Terça
    hora_inicio: '09:00',
    hora_fim: '19:00',
    intervalo_inicio: '12:00',
    intervalo_fim: '13:30',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'ex-3',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    dia_semana: 3, // Quarta
    hora_inicio: '09:00',
    hora_fim: '19:00',
    intervalo_inicio: '12:00',
    intervalo_fim: '13:30',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'ex-4',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    dia_semana: 4, // Quinta
    hora_inicio: '09:00',
    hora_fim: '19:00',
    intervalo_inicio: '12:00',
    intervalo_fim: '13:30',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'ex-5',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    dia_semana: 5, // Sexta
    hora_inicio: '09:00',
    hora_fim: '19:00',
    intervalo_inicio: '12:00',
    intervalo_fim: '13:30',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'ex-6',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    dia_semana: 6, // Sábado
    hora_inicio: '08:00',
    hora_fim: '18:00',
    intervalo_inicio: '12:00',
    intervalo_fim: '13:00',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const seedBloqueios: Bloqueio[] = [
  {
    id: 'bl-1',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    data: '2026-06-15', // Exemplo de folga programada
    hora_inicio: null, // Dia inteiro
    hora_fim: null,
    motivo: 'Curso de Especialização em Barbering Avançado',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'bl-2',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    data: '2026-06-20',
    hora_inicio: '15:00', // Bloqueio parcial
    hora_fim: '17:00',
    motivo: 'Consulta Odontológica',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Cria a lista padrão de categorias a cada chamada (o seed original gerava
// timestamps novos por leitura do db.json legado).
export function criarCategoriasPadrao(): CategoriaFinanceira[] {
  return [
    { id: 'cat-1', nome: 'Serviços', tipo: 'entrada', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-2', nome: 'Venda de Produtos', tipo: 'entrada', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-3', nome: 'Geral', tipo: 'entrada', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-4', nome: 'Insumos', tipo: 'saida', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-5', nome: 'Aluguel & Taxas', tipo: 'saida', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-6', nome: 'Marketing', tipo: 'saida', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-7', nome: 'Outros', tipo: 'saida', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  ];
}
