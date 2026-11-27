# Contexto:

Preciso estruturar esse template de front-end para a arquitetura feature-based;

## Modelo base:

```
src/
├── app/
│
├── features/
│
├── shared/
│
├── routes/
│
├── styles/
│
└── tests/
```

### 1. app/

Infraestrutura global da aplicação.

NÃO é domínio.

Responsabilidade
providers;
router;
context global;
bootstrap;
configuração da app;
layouts principais.
Estrutura
app/
├── providers/
├── router/
├── layouts/
├── config/
├── integrations/
└── entry/
Exemplo
app/
├── providers/

# Arquitetura Feature-Based — Guia resumido

## Contexto

Objetivo: reestruturar o template front-end para uma arquitetura feature-based clara e escalável.

## Modelo base (recomendado)

```
src/
├── app/
├── features/
├── shared/
├── routes/
├── styles/
└── tests/
```

### 1) app/ — Infraestrutura global

- Responsabilidade: providers, router, bootstrap, configurações e layouts principais. NÃO deve conter lógica de domínio.
- Estrutura sugerida:
  - `app/providers/` (ex.: `query-provider.tsx`, `theme-provider.tsx`, `auth-provider.tsx`)
  - `app/router/`
  - `app/layouts/`
  - `app/config/`
  - `app/integrations/`
  - `app/entry/`

### 2) features/ — Domínios (o coração da app)

- Cada feature representa um domínio (ex.: `auth`, `users`, `dashboard`).
- Estrutura ideal por feature:
  - `components/` — UI específica da feature (ex.: `LoginForm.tsx`)
  - `hooks/` — hooks da feature (ex.: `use-login.ts`)
  - `services/` — integração com API/backend (ex.: `auth.service.ts`)
  - `schemas/` — Zod schemas (ex.: `login.schema.ts`)
  - `types/` — tipos TS específicos
  - `lib/` — código técnico interno
  - `constants/` — constantes da feature
  - `utils/` — helpers internos
  - `routes/` — rotas específicas da feature
  - `tests/` — testes isolados
  - `index.ts` — barrel export

### 3) shared/ — Reutilizáveis (com critério)

- Regra: se o código depende de um domínio, NÃO vai para `shared`.
- Conteúdo típico:
  - `shared/components/` — componentes genuinamente genéricos (Button, Modal, Input, Table)
  - `shared/lib/` — integrações técnicas (axios, query-client, env)
  - `shared/hooks/`, `shared/utils/`, `shared/types/`, `shared/schemas/`, `shared/assets/`

### 4) routes/ — Composição de rotas

- Use `routes/` apenas para composição; delegue lógica às features.
- Exemplo:

```ts
// routes/login.tsx
import { LoginPage } from '#/features/auth'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})
```

- Boas práticas: a rota NÃO deve conter lógica pesada, fetches, forms ou regras — apenas conecta URL → feature.

### 5) styles/

- Estrutura: `styles/globals.css`, `styles/theme.css`, `styles/tailwind.css`.

### 6) tests/

- Contém setup, mocks, integração e e2e (ex.: `tests/setup.ts`, `tests/mocks/`, `tests/integration/`).

## Estrutura completa (exemplo)

```
src/
├── app/
│   ├── config/
│   ├── entry/
│   ├── integrations/
│   ├── layouts/
│   ├── providers/
│   └── router/
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── types/
│   │   └── index.ts
├── routes/
├── shared/
├── styles/
└── tests/
```

## Princípio guia — "A qual domínio pertence?"

- Se um componente/arquivo pertence ao domínio `auth`, coloque em `features/auth` (não em `shared`).

## Erros comuns

- Criar um `shared/` gigante e depositar tudo nele. Evite.

## Regras práticas

- Prefira `feature-specific` antes de `shared`.
- Limite dependências entre features; evite cadeias como `auth → billing → users`.
- Comunicação entre features: `services`, `shared` (pequeno), `contracts`, `events`.

## Próximos passos sugeridos

- Mapear as features atuais do template e criar as pastas iniciais em `src/features/`.
- Mover componentes e hooks existentes para as features correspondentes.
