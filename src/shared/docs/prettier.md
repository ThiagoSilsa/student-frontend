# Prettier

## O que é

Formatador de código opinativo.

## Para que serve

Padronizar formatação automaticamente e reduzir discussões de estilo.

## Vantagens

- Formata código de forma consistente.
- Fácil integração com lint e CI.
- Remove trabalho manual.

## Desvantagens

- Menor flexibilidade em estilos.
- Pode conflitar com algumas regras do ESLint.

## Como o projeto utiliza

- Configurado em `prettier.config.js`.
- Script `format` roda Prettier e ESLint.

## Decisões do `prettier.config.js`

- `semi: false` — padroniza código sem ponto e vírgula para reduzir ruído visual.
- `singleQuote: true` — usa aspas simples em JS/TS para consistência com o ESLint.
- `trailingComma: 'all'` — evita diffs ruidosos ao adicionar linhas e melhora legibilidade.
- `printWidth: 100` — limita largura de linha para leitura confortável sem quebrar demais.
- `tabWidth: 2` — padrão da comunidade front-end para consistência com o projeto.
- `useTabs: false` — garante indentação previsível e evita diferenças entre editores.
- `arrowParens: 'always'` — mantém parênteses em arrows para clareza e diffs estáveis.
- `bracketSpacing: true` — adiciona espaços em objetos para melhorar leitura.
- `jsxSingleQuote: false` — mantém aspas duplas em JSX por padrão de ecossistema.
- `plugins: ['prettier-plugin-tailwindcss']` — ordena classes do Tailwind automaticamente.

## Exemplos reais do projeto

- `prettier.config.js` define formato e plugin do Tailwind.

## Boas práticas

- Rode o format antes de commits.
- Evite regras duplicadas no ESLint.
- Mantenha configuração simples.

## Motivos da escolha no template

Automatiza o baseline de estilo e melhora velocidade de colaboração.
