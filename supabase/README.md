# Migrations — Detalhes Barbearia

Histórico executável do schema do Supabase (PostgreSQL 17): 13 tabelas,
funções de slot, policies de RLS e índices. É a única forma de recriar o banco
do zero; um `pg_dump` é foto de dados, não histórico.

## Como aplicar

```powershell
npm run db:push     # aplica pendentes, uma transação por arquivo
npm run db:verify   # confere o schema resultante
```

O runner (`scripts/run-migrations.ts`) mantém `public._migrations_applied`
(`filename`, `applied_at`) e **pula** o que já está registrado. Um arquivo novo
é aplicado dentro de `begin`/`commit`; falhou, faz rollback e para.

## Regras

- **Nunca apague uma migration aplicada.** Apagar não desfaz o efeito no banco
  (o SQL já rodou) e apaga o único registro de como o schema chegou ali.
- **Nunca reescreva uma migration aplicada.** Mudança nova é arquivo novo,
  numerado em sequência (`020_`, `021_`, ...).
- Antes de qualquer mudança estrutural: backup dos dados (ver "Backup" abaixo) e
  conferência em banco isolado quando houver `ALTER`.
- Migration que muda dado existente precisa ser idempotente e preservar linhas.
  Baseline aplicada não se reescreve.

## Escrita por tenant e chaves de integridade

- `023` removeu as policies de INSERT/UPDATE para `anon` e `authenticated`: a
  anon key é pública e todo escrita passa pelo Express com service role.
- `022` criou `uq_lanc_agendamento` (um agendamento concluído = um lançamento) e
  `uq_clientes_tenant_email` (uma ficha por e-mail por barbearia).
- `020` trocou `agendamentos.servico_id` de `uuid` para `text`, porque a coluna
  guarda CSV de UUIDs quando o cliente escolhe combo de serviços.

## Limitação conhecida (drift)

`public._migrations_applied` tem 25 registros e o repositório tem 23 arquivos.
Dois nomes foram apagados do repositório antes desta documentação existir:

- `008_agencia_plano_pagamento.sql`
- `009_agencia_financeiro.sql`

O efeito deles está no banco (tabela `agencia_financeiro` e migrations
`008_`/`009_` do domínio financeiro antigo), mas não há arquivo que o reproduza.
Um banco novo criado a partir deste repositório **não** terá essas alterações.
Enquanto isso não for resolvido com um baseline gerado do schema real, trate
essas duas como exceção documentada — não apague os registros da tabela.

## Backup

Antes de mudança estrutural, dump de dados por tabela fora do repositório
(ver `scripts/` e o diretório `barbearia-backup-<data>` usado na sessão de
28/11/2026). Schema e metadados também ficam lá: `schema_columns`,
`schema_constraints`, `schema_indexes`, `schema_triggers`, `schema_policies`,
`schema_functions.sql`.
