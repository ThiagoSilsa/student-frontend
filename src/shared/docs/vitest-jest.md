# Vitest/Jest

## O que é

Frameworks de testes para JavaScript/TypeScript. Vitest é otimizado para Vite e Jest é referência no ecossistema.

## Para que serve

Garantir confiabilidade do código com testes unitários e de integração.

## Vantagens

- Vitest é rápido e integrado ao Vite.
- APIs familiares para quem usa Jest.
- Boa integração com Testing Library.

## Desvantagens

- Configuração de ambiente pode exigir ajustes.
- Testes E2E ficam fora do escopo principal.

## Como o projeto utiliza

- Script `test` usa Vitest.
- Estrutura de testes prevista em `src/tests/` e `src/features/*/tests/`.

## Exemplos reais do projeto

- `src/tests/` reservado para setup e mocks.

## Boas práticas

- Teste lógica de negócio em features.
- Evite mocks excessivos em UI.
- Prefira testes de comportamento.

## Motivos da escolha no template

Vitest oferece velocidade e compatibilidade moderna com Vite, mantendo experiência próxima ao Jest.
