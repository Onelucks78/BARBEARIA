// server/data/json-store.ts
// Persistência local em db.json — usada quando o Supabase não está configurado.

import fs from 'fs';
import path from 'path';
import type {
  Barbeiro,
  Servico,
  Produto,
  Cliente,
  Agendamento,
  Expediente,
  Bloqueio,
  LancamentoFinanceiro,
  CategoriaFinanceira
} from '../../src/types.ts';
import { INITIAL_DB } from './seed/index.ts';
import { criarCategoriasPadrao } from './seed/operacao.ts';

const DB_FILE = path.join(process.cwd(), 'db.json');

// Interface for database structure
export interface DBState {
  barbeiros: Barbeiro[];
  servicos: Servico[];
  produtos: Produto[];
  clientes: Cliente[];
  agendamentos: Agendamento[];
  expedientes: Expediente[];
  bloqueios: Bloqueio[];
  lancamentos_financeiros: LancamentoFinanceiro[];
  categorias_financeiras: CategoriaFinanceira[];
}

// Read DB from disk or write initial
export function loadDB(): DBState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const db = JSON.parse(content) as DBState;
      let dirty = false;
      if (!db.categorias_financeiras) {
        db.categorias_financeiras = criarCategoriasPadrao();
        dirty = true;
      }
      if (dirty) {
        saveDB(db);
      }
      return db;
    }
  } catch (error) {
    console.error('Failed to read db.json, returning memory database instead:', error);
  }

  // Write initial and return
  saveDB(INITIAL_DB);
  return INITIAL_DB;
}

export function saveDB(data: DBState): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write db.json:', error);
  }
}
