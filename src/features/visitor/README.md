# Visitor — landing pública

Responsabilidade: a landing page para quem não está autenticado. Apresenta a
barbearia (hero, como funciona, planos, serviços, expediente, vitrine,
depoimentos, localização, CTA e rodapé), o menu/header, o popover de perfil e os
modais de agendamento, de registro e de "meus agendamentos".

`src/components/VisitorLayout.tsx` é apenas a fachada usada por `src/App.tsx`; a
implementação mora aqui.

## Entradas

`VisitorLayout` recebe `services`, `products`, `onLoginClick`,
`onBookingSuccess`, `loggedClient`, `onClientLogin` e `onClientLogout`.

## Mapa

| Arquivo | Conteúdo |
|---|---|
| `VisitorLayout.tsx` | Shell: estado de modais, menu mobile e popover, seletor global `window.selectBarberService` |
| `components/VisitorHeader.tsx` | Header fixo, navegação desktop, CTA "Agende Já", avatar do cliente |
| `components/ProfilePopover.tsx` | Popover de perfil (dados do cliente, "Ver Meus Agendamentos", login Google, sair) |
| `components/MobileNavDrawer.tsx` | Drawer de navegação mobile com theme toggle |
| `components/BookingPopupModal.tsx` | Modal que hospeda o `BookingWizard` em `popupMode` |
| `components/BookingsModal.tsx` | Lista de agendamentos do cliente logado |
| `components/RegistrationModal.tsx` | Conclusão de registro com upload de foto |
| `sections/HeroSection.tsx` | Hero com rating e CTAs |
| `sections/ComoFuncionaSection.tsx` | Três passos do atendimento |
| `sections/PlanosSection.tsx` | Planos Essential, Premium e Exclusive |
| `sections/ServicosSection.tsx` | Catálogo de serviços com limite de 4 e toggle |
| `sections/ExpedienteSection.tsx` | Bloco de horário de funcionamento |
| `sections/ProdutosSection.tsx` | Vitrine de produtos com limite de 4 e toggle |
| `sections/DepoimentosSection.tsx` | Avaliações fixas de clientes |
| `sections/LocalizacaoSection.tsx` | Endereço e link do Google Maps |
| `sections/FinalCtaSection.tsx` | CTA final de agendamento |
| `sections/Footer.tsx` | Rodapé institucional |
| `hooks/useVisitorProfile.ts` | Agendamentos do cliente, campos do registro e upload por arrastar/soltar |
| `format.ts` | Formatação de BRL das seções |

## Fluxo

1. O shell abre os modais por callbacks passados às seções; `onLoginClick` é
   repassado para `App` abrir o `AuthModal`.
2. "Agende Já", CTAs e "Reservar corte" abrem o `BookingPopupModal` com ou sem
   serviço pré-selecionado. O shell também registra `window.selectBarberService`
   enquanto monta.
3. Com cliente logado, abrir o popover ou o modal de agendamentos dispara
   `GET /api/agendamentos/cliente?email=&telefone=`.
4. O formulário de registro salva em `POST /api/cliente/perfil` e atualiza
   `logged_client` no `localStorage`.

## Contratos consumidos

- `GET /api/agendamentos/cliente?email=&telefone=` (via `authedFetch`)
- `POST /api/cliente/perfil` (via `authedFetch`)
- `POST /api/agendamentos` — indireto, pelo `BookingWizard`
- Login Google via `signInWithGoogle()` (`lib/useAdminSession.ts`)

## Como verificar

```powershell
npx tsc --noEmit
npm run build
```

As seções são apresentação pura; a validação de dados, preços e agenda é do
servidor.

## Limites

- O markup, as classes e as animações são os mesmos da landing original.
- O catálogo chega por props do `App`; esta feature não busca serviços nem
  produtos.
- `RegistrationModal` mantém o estado `showRegistrationModal` que nenhum fluxo
  abre hoje — o componente existe, mas fica sempre fechado.
