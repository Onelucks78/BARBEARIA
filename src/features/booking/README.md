# Booking — wizard de agendamento

Responsabilidade: o fluxo de reserva em cinco etapas (serviços, barbeiro, data,
horário, dados do cliente) mais a tela de sucesso com voucher, assim como o
login Google/telefone que fecha a reserva de visitantes.

`src/components/BookingWizard.tsx` é apenas a fachada usada por
`src/features/visitor` e `src/features/client`; a implementação mora aqui.

## Entradas

`BookingWizard` recebe `services`, `onBookingSuccess`, `loggedClient`,
`onClientLogin`, `popupMode`, `onClosePopup` e `preselectedService`.

## Mapa

| Arquivo | Conteúdo |
|---|---|
| `BookingWizard.tsx` | Shell: estado de envio/erro, validação entre passos, POST de reserva, `pending_booking` e composição dos passos |
| `steps/StepServico.tsx` | Etapa 1 — seleção de serviços, com preço VIP |
| `steps/StepProfissional.tsx` | Etapa 2 — escolha do barbeiro |
| `steps/StepDataHora.tsx` | Etapa 3 — calendário do mês com dias passados desabilitados |
| `steps/StepHorario.tsx` | Etapa 4 — grade de horários livres/ocupados |
| `steps/StepConfirmacao.tsx` | Etapa 5 — nome, telefone, observação e resumo |
| `steps/StepSucesso.tsx` | Etapa 6 — voucher, impressão, novos agendamentos |
| `components/WizardHeader.tsx` | Cabeçalho com etapa atual, barra de progresso e fechar |
| `components/WizardFooter.tsx` | Resumo do rodapé e botões Voltar/Continuar/Confirmar |
| `components/GoogleLoginPopup.tsx` | Popup de login Google, telefone ou continuar sem login |
| `hooks/useBookingDraft.ts` | Rascunho: serviços, barbeiro, data, horário, dados, totais e reset |
| `hooks/useAvailableSlots.ts` | `GET /api/horarios-livres` quando data/serviços/barbeiro mudam; respostas fora de ordem são abortadas |
| `hooks/useProfissionais.ts` | `GET /api/profissionais` |
| `hooks/useCalendar.ts` | Navegação de mês e grade de dias |
| `hooks/useWizardChrome.ts` | Tela cheia mobile, hash `#agendar-sessao` e `window.selectBarberService` |
| `lib/planPricing.ts` | Prévia de elegibilidade/preço por plano (espelha o servidor) |
| `lib/printVoucher.ts` | Janela de impressão do comprovante com escape de HTML |
| `lib/format.ts` | Formatação de BRL |

## Fluxo

1. Ao montar, define a data como hoje e, se houver apenas um barbeiro, já o
   seleciona. `preselectedService` preenche a etapa 1.
2. Continuar valida cada etapa (`step` 1–4) e avança; Voltar retrocede.
3. A etapa 5 envia `POST /api/agendamentos` com `servico_id` (ids separados por
   vírgula), `profissional_id`, `data`, `horario`, `nome_cliente`,
   `telefone_cliente`, `observacao` e `cliente_email` quando há sessão. O POST
   usa `authedFetch`, então o JWT da sessão segue no `Authorization` e o
   servidor resolve o cliente (e o preço do plano) pelo token.
4. Sem cliente logado, a reserva é gravada em `localStorage.pending_booking` e o
   popup de login é aberto; "continuar sem login" remove a chave e envia o POST.
5. Sucesso emite o evento `agendamento-criado` e mostra o voucher.

## Contratos consumidos

- `GET /api/profissionais`
- `GET /api/horarios-livres?data=&servico_id=&profissional_id=&all=true`
- `POST /api/agendamentos`
- Login Google via `signInWithGoogle()`; telefone via `ClientAuthModal`

## Como verificar

```powershell
npx tsc --noEmit
npm run build
```

O preço final, a disponibilidade e a criação da reserva são decididos no
servidor; `planPricing.ts` é apenas prévia visual.

## Limites

- O markup, as classes e as animações dos passos são os mesmos do wizard
  original.
- O exemplo "Imprimir PDF" abre a janela de impressão do navegador; o PDF é
  gerado pelo usuário.
- `showGoogleLoginPopup` só é aberto no fluxo de visitante; usuários logados
  enviam a reserva direto.
