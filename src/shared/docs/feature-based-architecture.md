# Feature-Based Architecture

## O que é

Modelo de organização do front-end por domínio de negócio, agrupando componentes, hooks, schemas e serviços em features.

## Para que serve

Melhorar coesão e isolamento entre áreas do produto, facilitando escalabilidade e manutenção.

## Vantagens

- Reduz acoplamento entre módulos.
- Facilita ownership por times.
- Aumenta clareza do que pertence a cada domínio.

## Desvantagens

- Requer disciplina para evitar "shared" gigante.
- Pode gerar duplicação se reutilização não for bem avaliada.

## Responsabilidades

### app/ (infraestrutura global)

Camada técnica comum a toda a aplicação. Não contém lógica de domínio.

- app/config/ — Configurações globais.
- app/entry/ — Bootstrap e entradas da aplicação.
- app/integrations/ — Integrações com bibliotecas externas (ex.: TanStack Query).
- app/layouts/ — Layouts base, como o documento raiz.
- app/providers/ — Providers globais de estado, tema, autenticação e query client.
- app/router/ — Criação e configuração do router principal.

### features/ (domínios)

Cada feature representa um domínio do produto e concentra sua regra de negócio, UI e integrações.

- features/docs/ — Feature de documentação técnica do template.
  - components/ — Componentes visuais da feature.
  - constants/ — Constantes específicas da feature.
  - hooks/ — Hooks da feature.
  - lib/ — Lógica interna de apoio.
  - routes/ — Exports e composição de rotas da feature.
  - schemas/ — Schemas de validação da feature.
  - services/ — Comunicação com API ou integrações.
  - tests/ — Testes da feature.
  - types/ — Tipos específicos da feature.
  - utils/ — Funções auxiliares da feature.

### routes/ (composição de rotas)

Camada fina que conecta URL -> feature. Não deve conter lógica de domínio.

- \_\_root.tsx — Rota raiz e estrutura base da aplicação.
- index.tsx — Rota inicial.

### shared/ (reutilizáveis reais)

Código genérico reutilizável entre features, sem depender de domínio específico.

- assets/ — Imagens, ícones e recursos estáticos compartilhados.
- components/ — Componentes genéricos reutilizáveis.
  - ui/ — Componentes base de interface, como button, input e select.
- constants/ — Constantes globais compartilhadas.
- hooks/ — Hooks genéricos reutilizáveis.
- lib/ — Helpers e utilitários técnicos compartilhados.
- schemas/ — Schemas genéricos.
- types/ — Tipos compartilhados.
- utils/ — Funções utilitárias gerais.
- docs/ — Documentação textual das tecnologias e padrões do projeto.

### styles/ (estilos globais)

Arquivos de estilo compartilhados (ex.: tokens e resets).

### tests/ (testes globais)

Estrutura de testes fora de uma feature específica.

- integration/ — Testes de integração.
- unit/ — Testes unitários.

### public/ (arquivos públicos)

Arquivos servidos diretamente pelo servidor.

- public/docs/ — Documentação estática publicada.

## Boas práticas

- Priorize code ownership por feature.
- Evite dependências cruzadas entre features.
- Mantenha `shared/` pequeno e genérico.
- Use barrel exports para reduzir acoplamento de paths.

## Motivos da escolha no template

O template precisa ser escalável e reutilizável para diferentes produtos. A arquitetura feature-based oferece evolução simples sem overengineering.
