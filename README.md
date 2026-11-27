# Techlithy CRM Frontend Template

Starter profissional para front-ends modernos com arquitetura feature-based, TanStack Start e foco em escalabilidade.

## Visao geral

- Objetivo: oferecer base reutilizavel para CRMs e apps B2B.
- Principios: baixo acoplamento, alta coesao, simplicidade e type safety.
- Rotas apenas conectam URL -> feature.

## Stack principal

- TanStack Start + TanStack Router
- TypeScript
- TailwindCSS
- Zod
- TanStack Query
- Shadcn UI
- ESLint + Prettier
- Vitest

## Estrutura do projeto

```
src/
├── app/              # infraestrutura global
├── features/         # dominios da aplicacao
├── shared/           # reutilizaveis reais
├── routes/           # composicao de rotas
├── styles/           # estilos globais
└── tests/            # setup e suites
```

## Como iniciar

```bash
npm install
npm run dev
```

Aplicacao disponivel em `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run test
npm run lint
npm run format
npm run check
```

## Convencoes principais

- Features concentram dominio e regras de negocio.
- `shared/` e pequeno e generico.
- Rotas sao finas e delegam para features.
- Zod para validacao de dados e contratos.

## Documentacao tecnica

As documentacoes de tecnologia ficam em `src/shared/docs/` e sao exibidas na rota `/docs`.

Tecnologias documentadas:

- Feature-Based Architecture
- TanStack Start
- Zod
- TypeScript
- TailwindCSS
- Vitest/Jest
- Shadcn UI
- ESLint
- Prettier

## Arquitetura

Referencie a base em `public/docs/arquitetura.md` e mantenha as regras:

- `app/` apenas infraestrutura global.
- `features/` para dominio.
- `shared/` apenas genericos.
- `routes/` apenas composicao.

## Rotas

As rotas sao file-based em `src/routes` e delegam para as features:

```tsx
import { createFileRoute } from '#tanstack/react-router'
import { DocsPage } from '#/features/docs'

export const Route = createFileRoute('/docs')({
  component: DocsPage,
})
```

## Licenca

Template interno da Techlithy. Ajuste conforme necessidades do projeto.
