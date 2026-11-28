// server/data/seed/index.ts
// Monta o DBState inicial e o histórico fictício do fallback db.json.

import type {
  DBState
} from '../json-store.ts';
import type { Agendamento, LancamentoFinanceiro } from '../../../src/types.ts';
import { minutesToHHMM, hhmmToMinutes } from '../time.ts';
import { seedBarbeiros, seedServicos, seedProdutos, seedClientes } from './catalogo.ts';
import { seedExpedientes, seedBloqueios, criarCategoriasPadrao } from './operacao.ts';

// Seed Initial Data
export const INITIAL_DB: DBState = {
  barbeiros: seedBarbeiros,
  servicos: seedServicos,
  produtos: seedProdutos,
  clientes: seedClientes,
  // We'll generate a few past agendamentos and future ones
  agendamentos: [],
  expedientes: seedExpedientes,
  bloqueios: seedBloqueios,
  lancamentos_financeiros: [],
  categorias_financeiras: criarCategoriasPadrao()
};

// Generate some historical data in seed to make charts look beautiful right away
function populateSeedHistory() {
  const agendamentos: Agendamento[] = [];
  const lancamentos: LancamentoFinanceiro[] = [];

  const servicosInfo = INITIAL_DB.servicos;
  const clientesInfo = INITIAL_DB.clientes;

  // Create 15-20 past bookings over the last 10 days
  const today = new Date('2026-06-06T12:00:00Z');

  for (let i = 10; i >= 0; i--) {
    const activeDate = new Date(today);
    activeDate.setDate(today.getDate() - i);
    const dateStr = activeDate.toISOString().split('T')[0];
    const dayOfWeek = activeDate.getDay();

    // Weekday check - skip sundays (day 0) for completed booking generation
    if (dayOfWeek === 0) continue;

    // Day faturamento
    const times = ['09:30', '11:00', '14:30', '16:00', '17:30'];
    times.forEach((t, idx) => {
      // Randomly choose client, service and status
      const cli = clientesInfo[idx % clientesInfo.length];
      const srv = servicosInfo[(idx + i) % servicosInfo.length];

      const startIso = `${dateStr}T${t}:00`;
      const endMins = hhmmToMinutes(t) + srv.duracao_minutos;
      const endStr = minutesToHHMM(endMins);
      const endIso = `${dateStr}T${endStr}:00`;

      // mostly "concluido", but some "faltou" or "cancelado"
      let status: 'agendado' | 'confirmado' | 'concluido' | 'cancelado' | 'faltou' = 'concluido';
      if (i === 0 && idx > 2) {
        status = 'agendado'; // Future slots of today
      } else if (idx === 4 && i % 3 === 0) {
        status = 'faltou';
      } else if (idx === 1 && i % 4 === 0) {
        status = 'cancelado';
      }

      const booking: Agendamento = {
        id: `a-past-${i}-${idx}`,
        barbeiro_id: 'b-1',
        profissional_id: 'p-1',
        servico_id: srv.id,
        cliente_id: cli.id,
        nome_cliente: cli.nome,
        telefone_cliente: cli.telefone,
        inicio_em: startIso,
        fim_em: endIso,
        status,
        preco_cobrado: srv.preco,
        observacao: idx % 2 === 0 ? 'Corte de rotina rápida' : '',
        created_at: new Date(startIso).toISOString(),
        updated_at: new Date(startIso).toISOString()
      };
      agendamentos.push(booking);

      // If completed, add corresponding incoming financial launch
      if (status === 'concluido') {
        lancamentos.push({
          id: `lf-appt-${booking.id}`,
          barbeiro_id: 'b-1',
          profissional_id: 'p-1',
          tipo: 'entrada',
          descricao: `Serviço: ${srv.nome} - Cliente: ${cli.nome}`,
          valor: srv.preco,
          categoria: 'Serviço de Corte',
          forma_pagamento: idx % 3 === 0 ? 'pix' : (idx % 3 === 1 ? 'dinheiro' : 'cartao'),
          agendamento_id: booking.id,
          produto_id: null,
          data: dateStr,
          created_at: new Date(startIso).toISOString(),
          updated_at: new Date(startIso).toISOString()
        });
      }
    });

    // Add some random expense per day or every few days
    if (i % 3 === 0) {
      lancamentos.push({
        id: `lf-exp-${i}-1`,
        barbeiro_id: 'b-1',
        profissional_id: 'p-1',
        tipo: 'saida',
        descricao: 'Suprimentos da Barbearia (Gola higiênica e lâminas)',
        valor: 120.00,
        categoria: 'Insumos',
        forma_pagamento: 'pix',
        agendamento_id: null,
        produto_id: null,
        data: dateStr,
        created_at: new Date(`${dateStr}T12:00:00`).toISOString(),
        updated_at: new Date(`${dateStr}T12:00:00`).toISOString()
      });
    }

    if (i % 5 === 0) {
      lancamentos.push({
        id: `lf-prod-${i}`,
        barbeiro_id: 'b-1',
        profissional_id: 'p-1',
        tipo: 'entrada',
        descricao: 'Venda de Produto: Pomada Modeladora Matte',
        valor: 45.00,
        categoria: 'Venda de Produto',
        forma_pagamento: 'dinheiro',
        agendamento_id: null,
        produto_id: 'p-1',
        data: dateStr,
        created_at: new Date(`${dateStr}T14:00:00`).toISOString(),
        updated_at: new Date(`${dateStr}T14:00:00`).toISOString()
      });
    }
  }

  // Monthly fixed expenses
  lancamentos.push({
    id: 'lf-fixed-rent',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    tipo: 'saida',
    descricao: 'Aluguel Comercial do Ponto',
    valor: 1500.00,
    categoria: 'Aluguel',
    forma_pagamento: 'pix',
    agendamento_id: null,
    produto_id: null,
    data: '2026-06-01',
    created_at: new Date('2026-06-01T10:00:00Z').toISOString(),
    updated_at: new Date('2026-06-01T10:00:00Z').toISOString()
  });

  lancamentos.push({
    id: 'lf-fixed-energy',
    barbeiro_id: 'b-1',
    profissional_id: 'p-1',
    tipo: 'saida',
    descricao: 'Conta de Energia Elétrica e Água',
    valor: 350.00,
    categoria: 'Utilidades',
    forma_pagamento: 'pix',
    agendamento_id: null,
    produto_id: null,
    data: '2026-06-03',
    created_at: new Date('2026-06-03T10:00:00Z').toISOString(),
    updated_at: new Date('2026-06-03T10:00:00Z').toISOString()
  });

  INITIAL_DB.agendamentos = agendamentos;
  INITIAL_DB.lancamentos_financeiros = lancamentos;
}

populateSeedHistory();
