# POC — Login com Instagram (Next.js + Auth.js)

Aplicação mínima que demonstra **OAuth com a Instagram Platform** (fluxo **Business Login**): botão “Login com Instagram”, callback e exibição dos dados do perfil na sessão.

## Stack

- **Next.js 16** (App Router)
- **Auth.js / NextAuth v5** (`next-auth@beta`)
- **TypeScript** e **Tailwind CSS**

## O que a POC faz

1. Página inicial com **Login com Instagram** (server action → `signIn("instagram")`).
2. Redirecionamento para o Instagram; após autorizar, retorno para `/api/auth/callback/instagram`.
3. Sessão JWT com dados vindos do **Instagram Graph API** (`GET /me`).
4. Painel com **ID**, **username**, **nome**, **tipo de conta** e indicação de que **e-mail não é fornecido** pela API.

## Estrutura relevante

| Caminho | Função |
|--------|--------|
| `src/auth.ts` | Configuração do Auth.js, provider Instagram customizado, callbacks JWT/session |
| `src/app/api/auth/[...nextauth]/route.ts` | Handlers `GET`/`POST` do OAuth |
| `src/app/page.tsx` | UI, `auth()`, `signIn`, `signOut` |
| `src/types/next-auth.d.ts` | Extensão dos tipos `Session` e `JWT` |
| `.env.example` | Variáveis necessárias (copiar para `.env`) |

## Por que o provider foi customizado

O provider **padrão** do Auth.js para Instagram usa `api.instagram.com` com escopo `user_profile` (fluxo antigo de **Basic Display**, hoje incompatível com apps **Business**).

Esta POC alinha o painel da Meta ao código:

- **Authorize:** `https://www.instagram.com/oauth/authorize` com escopos `instagram_business_*` e `force_reauth=true`.
- **Token:** `https://api.instagram.com/oauth/access_token` com **`token.conform`**: a resposta da Meta não inclui `token_type`, mas a biblioteca OAuth exige — injetamos `token_type: "bearer"`.
- **Perfil:** requisição manual a `https://graph.instagram.com/v21.0/me` com `access_token` na **query** (como a documentação da Graph API descreve).

Referências: [OAuth Authorize (Instagram Platform)](https://developers.facebook.com/docs/instagram-platform/reference/oauth-authorize/), [GET /me](https://developers.facebook.com/docs/instagram-platform/reference/me/).

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

| Variável | Descrição |
|----------|-----------|
| `AUTH_SECRET` | Segredo do Auth.js (ex.: `openssl rand -base64 32`) |
| `AUTH_URL` | URL **pública HTTPS** do app **sem barra final** (obrigatório com túnel ou deploy). Ex.: `https://meu-subdominio.loca.lt` |
| `AUTH_INSTAGRAM_ID` | **ID do app** em *Configurações → Básico* (mesmo valor do `client_id` nos URLs de teste do painel) |
| `AUTH_INSTAGRAM_SECRET` | **Chave secreta do app** em *Configurações → Básico* |
| `AUTH_INSTAGRAM_SCOPE` | *(Opcional)* Lista de escopos **separados por vírgula**. Se omitido, usa o conjunto padrão de escopos `instagram_business_*` definido em `src/auth.ts` |

A URL de callback registrada na Meta deve ser exatamente:

```text
{AUTH_URL}/api/auth/callback/instagram
```

## HTTPS em desenvolvimento

A Meta exige **HTTPS** para redirects válidos. Em máquina local, use um túnel, por exemplo:

```bash
npx localtunnel --port 3000
# ou, para tentar o mesmo subdomínio (se disponível):
npx localtunnel --port 3000 --subdomain meu-app-canta
```

Atualize `AUTH_URL` com a URL HTTPS do túnel e o mesmo host nas **URIs de redirecionamento OAuth** do app.

### Aviso do Next.js (`allowedDevOrigins`)

Se o console mostrar aviso de **cross-origin** para `/_next/webpack-hmr` ao abrir o site pelo domínio do túnel, isso afeta só o hot reload em dev. Opcionalmente, em `next.config.ts`:

```ts
const nextConfig = {
  allowedDevOrigins: ["meu-app-canta.loca.lt"],
};
```

(substitua pelo host real do seu túnel.)

## Passo a passo — Meta for Developers

Resumo do fluxo usado nesta POC (app **Business**, produto **Instagram**, usuário de teste, callback).

### 1. Criar o app

1. Acesse [developers.facebook.com](https://developers.facebook.com/) e faça login.
2. Vá em **Meus apps** → **Criar app**.
3. Escolha um caso de uso compatível com **Instagram** / API comercial (conforme as opções exibidas pelo assistente).
4. Ao definir o tipo do app, use **Business** (empresa / negócio), **não** o tipo voltado apenas a consumidor — o fluxo de **Instagram Business API** e escopos `instagram_business_*` depende desse contexto.

### 2. Adicionar o produto Instagram

1. No painel do app, em **Adicionar produto** (ou equivalente), adicione **Instagram**.
2. Siga as telas de configuração do produto (Instagram API com Instagram Login / Business Login, conforme a documentação atual do assistente).
3. Anote o **ID do app** e a **chave secreta** em **Configurações → Básico** — são os valores de `AUTH_INSTAGRAM_ID` e `AUTH_INSTAGRAM_SECRET`.

### 3. Usuário de teste e conta Instagram

1. Enquanto o app estiver em **modo de desenvolvimento**, apenas contas autorizadas conseguem concluir o OAuth.
2. Em **Funções → Usuários de teste** (e, se necessário, **Testadores do app** / **Instagram Testers**, conforme o painel), adicione os usuários que vão testar o login.
3. A conta Instagram usada no fluxo costuma precisar ser **profissional** (criador ou empresa), alinhada ao que a Meta exige para esses escopos. Aceite os convites de teste no Instagram/Facebook quando solicitado.

### 4. URI de redirecionamento (callback)

1. Na configuração do app, localize **URIs de redirecionamento OAuth válidos** (ou campo equivalente para Instagram / Login com OAuth).
2. Cadastre a URL completa do callback, por exemplo:

   `https://SEU_TUNEL.loca.lt/api/auth/callback/instagram`

3. Garanta que **não** haja diferença de barra final, `http` vs `https` ou host em relação ao `AUTH_URL` que você usa no `.env`.

### 5. Escopos e App Review

Os escopos padrão desta POC são amplos (`publicar`, `mensagens`, `insights`, etc.). Em desenvolvimento, use contas de teste e permissões em modo dev. Para produção, a Meta costuma exigir **App Review** para cada permissão avançada. Para testes iniciais, você pode reduzir `AUTH_INSTAGRAM_SCOPE` apenas a `instagram_business_basic` no `.env`.

## Como executar

```bash
npm install
cp .env.example .env
# Edite .env com AUTH_SECRET, AUTH_URL, AUTH_INSTAGRAM_ID, AUTH_INSTAGRAM_SECRET

npm run dev
```

Abra o app pela URL pública (`AUTH_URL`) se estiver usando túnel; caso contrário, `http://localhost:3000` só funciona se a Meta aceitar esse redirect (em geral não, para este fluxo).

```bash
npm run build
npm start
```

## Problemas comuns

| Sintoma | Causa provável |
|--------|----------------|
| `Invalid platform app` | `client_id` / secret errados (ex.: não são os de **Configurações → Básico**) ou fluxo antigo (Basic Display) misturado com app Business |
| `token_type` / erro no callback após “Permitir” | Resposta do token sem `token_type` — tratado nesta POC com `token.conform` em `src/auth.ts` |
| Redirect URI mismatch | URI na Meta diferente de `{AUTH_URL}/api/auth/callback/instagram` |
| Permissões negadas | App em dev sem usuário de teste ou escopo exige revisão / conta não profissional |

## Segurança

- Não commite `.env` nem logs que contenham `access_token`.
- Trate tokens exibidos em logs de desenvolvimento como **comprometidos** e revogue-os no painel da Meta se vazarem.

## Licença e escopo

Esta POC é apenas para aprendizado. Integrações reais devem seguir as [políticas da Meta](https://developers.facebook.com/policy/) e a documentação atualizada da [Instagram Platform](https://developers.facebook.com/docs/instagram-platform/).
