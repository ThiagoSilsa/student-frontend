# TypeScript

## O que é

Superset do JavaScript com tipagem estática.

## Para que serve

Aumentar confiabilidade do código e melhorar DX com autocompletes e refactors seguros.

## Vantagens

- Reduz bugs em runtime.
- Melhora legibilidade e manutenção.
- Ajuda na evolução de contratos.

## Desvantagens

- Curva de aprendizado.
- Exige disciplina na modelagem de tipos.

## Como o projeto utiliza

- Tipagem forte em toda a base.
- Tipos por feature em `src/features/*/types/`.
- Tipos compartilhados em `src/shared/types/` quando necessário.

## Decisões do `tsconfig.json`

- `include` inclui TS/TSX e configs para garantir checagem consistente.
- `target: 'ES2022'` — usa recursos modernos e reduz transpile desnecessário.
- `jsx: 'react-jsx'` — habilita o novo runtime de JSX do React.
- `module: 'ESNext'` — preserva módulos para o bundler otimizar.
- `paths` com `#/*` — cria aliases para imports legíveis.
- `lib: ['ES2022', 'DOM', 'DOM.Iterable']` — adiciona tipos do browser e APIs modernas.
- `types: ['vite/client']` — garante tipos do Vite no ambiente.

### Bundler mode

- `moduleResolution: 'bundler'` — alinha resolução de módulos ao bundler moderno.
- `allowImportingTsExtensions: true` — permite imports com extensão quando necessário.
- `verbatimModuleSyntax: true` — preserva sintaxe de import/export para o bundler.
- `noEmit: true` — TypeScript apenas valida, emissão fica com o bundler.

### Linting

- `skipLibCheck: true` — acelera build ignorando checagem de libs.
- `strict: true` — ativa checagens rigorosas para type safety.
- `noUnusedLocals: true` — evita código morto.
- `noUnusedParameters: true` — evita parâmetros sem uso.
- `noFallthroughCasesInSwitch: true` — evita erros em switch.
- `noUncheckedSideEffectImports: true` — sinaliza imports com efeitos colaterais não verificados.

## Exemplos reais do projeto

- `src/features/docs/types/` define contratos do conteúdo de docs.
- `src/app/router/index.ts` tipa o contexto do router.

## Boas práticas

- Prefira tipos explícitos em boundaries.
- Use inferência em componentes simples.
- Centralize tipos por domínio.

## Motivos da escolha no template

Type safety e base essencial para um template profissional e escalável.
