# Auth — entrada do app

Responsabilidade: as duas portas de autenticação do app. `AuthModal` é a porta
única usada por `App` (Google, telefone com senha, e-mail com senha e recuperação
de senha); `ClientAuthModal` é a porta curta de telefone usada pelo wizard de
agendamento.

`src/components/AuthModal.tsx` e `src/components/ClientAuthModal.tsx` são
fachadas; a implementação mora aqui.

## Entradas

- `AuthModal({ onClose, onLoginSuccess })`
- `ClientAuthModal({ onClose, onLoginSuccess? })`

## Mapa

| Arquivo | Conteúdo |
|---|---|
| `AuthModal.tsx` | Telas `escolha`, `telefone` (entrar/criar) e `email`; Google, login/cadastro por telefone, login por e-mail e reset de senha |
| `ClientAuthModal.tsx` | Abas "Já tenho conta" e "Criar conta" somente com telefone |
| `formatarTelefone.ts` | Máscara visual `(11) 98765-4321`; o valor enviado é só dígito |

## Fluxo

1. Os dois modais escutam `supabase.auth.onAuthStateChange`; quando a sessão
   aparece, chamam `onLoginSuccess` (quando existe) e `onClose`.
2. `AuthModal` delega ao `lib/useAdminSession.ts`: `signInAdminWithGoogle`,
   `signInClient`, `signInClientTelefone` e `signUpClientTelefone`. Telefone já
   cadastrado volta para a aba de entrada com a mensagem própria.
3. `ClientAuthModal` usa `signInClientTelefone`/`signUpClientTelefone` com a
   mesma tradução do erro `invalid login credentials`.
4. `AuthModal` exibe o botão de modo offline apenas quando
   `localStorage.supabase_offline === 'true'`.

## Contratos consumidos

- Supabase Auth via `lib/supabase.ts` (sessão e `resetPasswordForEmail`)
- Helpers de `lib/useAdminSession.ts`
- O papel do usuário (cliente ou barbeiro) é decidido no `App` a partir do
  `app_metadata` gravado pelo servidor.

## Como verificar

```powershell
npx tsc --noEmit
npm run build
```

Autenticação real exige Supabase configurado; build e typecheck não exercitam o
provedor.

## Limites

- O markup, as classes e as animações são os mesmos dos modais originais.
- O modal depende de rede e de credenciais do Supabase; não há teste de fluxo
  automatizado nesta pasta.
