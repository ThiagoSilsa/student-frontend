# TailwindCSS

## O que é

Framework CSS utility-first.

## Para que serve

Construir interfaces rapidamente com classes utilitárias e consistência visual.

## Vantagens

- Rapidez de desenvolvimento.
- Design consistente.
- Remove CSS morto com facilidade.

## Desvantagens

- HTML com muitas classes.
- Exige convenção para manter legibilidade.

## Como o projeto utiliza

- Classes utilitárias em componentes.
- Tokens de tema em `src/styles/globals.css`.
- Tipografia com `@tailwindcss/typography`.

## Exemplos reais do projeto

- `src/features/docs/components/docs-page.tsx` usa grid responsivo.
- `src/styles/globals.css` define tokens visuais.

## Boas práticas

- Extraia componentes reutilizáveis em `shared/`.
- Use classes utilitárias de forma consistente.
- Prefira tokens CSS para temas.

## Motivos da escolha no template

Flexibilidade e velocidade sem criar CSS customizado excessivo.
