# TanStack Start

## O que é

Framework full-stack da TanStack que combina React, router baseado em arquivos e integração com data fetching.

## Para que serve

Acelerar o bootstrap da aplicação com roteamento tipado, SSR e integração com TanStack Query.

## Vantagens

- Roteamento tipado e eficiente.
- Suporte nativo a SSR e prefetch.
- Integração direta com TanStack Query.

## Desvantagens

- Ecossistema menos difundido que Next.js.
- Requer conhecimento do TanStack Router.

## Como o projeto utiliza

- Rotas file-based em `src/routes/`.
- `src/router.tsx` delega ao router em `src/app/router/`.
- Contexto do Query integrado no router.

## Exemplos reais do projeto

- `src/routes/__root.tsx` define shell do documento.
- `src/routes/docs.tsx` conecta a rota /docs a uma feature.

## Boas práticas

- Mantenha rotas sem lógica de domínio.
- Use prefetch com `defaultPreload` quando fizer sentido.
- Separe providers globais em `src/app/providers/`.

## Motivos da escolha no template

Oferece base moderna, tipada e performática, com foco na stack TanStack escolhida pelo template.
