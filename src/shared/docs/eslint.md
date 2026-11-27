# ESLint

## O que é

Ferramenta de análise estática para JavaScript/TypeScript.

## Para que serve

Garantir padrões de código e evitar problemas comuns.

## Vantagens

- Detecta bugs cedo.
- Padroniza estilo com regras consistentes.
- Integração com IDE.

## Desvantagens

- Pode gerar ruído se mal configurado.
- Requer manutenção de regras.

## Como o projeto utiliza

- Configurado em `eslint.config.js`.
- Script `lint` roda o ESLint na base inteira.

## Decisões do `eslint.config.js`

- `...tanstackConfig` — herda regras oficiais da stack TanStack.
- `import/no-cycle: 'warn'` — alerta ciclos de import sem quebrar o fluxo de dev.
- `import/order: 'warn'` — padroniza ordem de imports para legibilidade.
- `sort-imports: 'off'` — evita conflito com o ordenamento do plugin de imports.
- `@typescript-eslint/array-type: 'off'` — libera uso de `T[]` ou `Array<T>` conforme contexto.
- `@typescript-eslint/require-await: 'off'` — evita falso positivo em funções async sem await.
- `pnpm/json-enforce-catalog: 'off'` — não força catálogo de dependências no template.
- `no-console` com `warn` e `error` permitidos — evita logs acidentais sem bloquear alertas úteis.
- `ignores` para `eslint.config.js` e `prettier.config.js` — evita lintar arquivos de config.

## Exemplos reais do projeto

- `eslint.config.js` define regras e plugins.

## Boas práticas

- Evite regras redundantes com o Prettier.
- Mantenha o lint rápido.
- Ajuste regras por contexto, não por preferência.

## Motivos da escolha no template

Mantém qualidade consistente sem depender de revisões manuais.
