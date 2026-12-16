# AGENTS.md

# 1. Projeto/Stack & Ambiente

- Tecnologias: React, TypeScript, TanStack Start, TanStack Router, TanStack Query, React Hook Form, Zod, TailwindCSS, shadcn/ui, i18next.
- Package Manager: npm (Sempre rode `npm run format` and `npm run test` antes de finalizar)
- **NUNCA modificar `src/styles/globals.css`** — variáveis CSS customizadas devem ser evitadas; prefira cores nativas do Tailwind (ex.: `amber-500`, `red-500`, `gray-400`).
- Demais orientações em arquivos específicos em `src/shared/docs`

---

# 2. Arquitetura && Convenções

O projeto segue arquitetura Feature-Based. Estrutura principal:

```txt
src/
├── app/                         # Configuração global da aplicação
│   ├── config/                  # Variáveis de ambiente e configurações globais
│   ├── guards/                  # Proteções de rota e autenticação
│   ├── integrations/            # Integrações com bibliotecas externas
│   ├── layouts/                 # Layouts raiz da aplicação
│   ├── providers/               # Context providers (Auth, Theme, Query, etc.)
│   └── router/                  # Configuração central do TanStack Router
│
├── features/                    # Funcionalidades/domínios da aplicação
│   └── nome-da-feature/
│       ├── components/          # Componentes visuais exclusivos da feature
│       ├── hooks/               # Hooks React da feature (query, mutation, handlers)
│       ├── i18n/                # Traduções da feature
│       ├── mappers/             # Transformação entre Form, Payload, Entity e ViewModel
│       ├── pages/               # Páginas da feature (orquestração)
│       ├── routes/              # Configuração de rotas da feature
│       ├── lib/                 # Regras de negócio da feature
│       ├── schemas/             # Schemas Zod da feature
│       ├── services/            # Comunicação HTTP da feature
│       └── types/               # Tipagens da feature
│
├── shared/                      # Código reutilizável por toda a aplicação
│   ├── assets/                  # Imagens, ícones e arquivos estáticos
│   ├── components/              # Componentes reutilizáveis globais
│   ├── controller/              # Camada HTTP base (fetch, headers, auth, etc.)
│   ├── docs/                    # Documentação técnica para equipe e IA
│   ├── enum/                    # Enums compartilhados
│   ├── hoc/                     # Higher Order Components
│   ├── hooks/                   # Hooks reutilizáveis entre features
│   ├── lib/                     # Regras de negócio compartilhadas da aplicação
│   ├── mappers/                 # Mappers compartilhados (somente se realmente genéricos)
│   ├── utils/                   # Funções puramente utilitárias e independentes do domínio da aplicação;
│   ├── schemas/                 # Schemas compartilhados
│   └── types/                   # Tipagens compartilhadas
│
├── widgets/                     # Composição de múltiplos componentes/features
│   └── nome-do-widget/
│       ├── components/          # Componentes internos do widget
│       ├── hooks/               # Hooks específicos do widget
│       ├── i18n/                # Traduções do widget
│       ├── docs/                # Documentação do widget
│       ├── lib/                 # Regras de negócio do widget
│       ├── services/            # Serviços exclusivos do widget (caso necessário)
│       └── types/               # Tipagens do widget
│
├── routes/                      # File-based routing do TanStack Router
│                                # Apenas definição das rotas da aplicação
│
├── i18n/                        # Configuração global de internacionalização
│                                # Registro de namespaces e idiomas
│
└── styles/                      # Estilos globais da aplicação
```

- Não pode haver dependencias entre features;
- Use o namming convention como unit.service.ts, unit.mapper.ts, unit.schema.ts;

---

# 3. Estilo && Regras

- Não deve ser criado estilos em globals.css
- Nome dos arquivos em kebab-case, lowercase, separado por pontos `unit-management.mapper.ts`
- Não chamar API diretamente em componentes
- Não colocar lógica de negócio em componentes visuais
- Não colocar react em services
- Não colocar feature dentro de shared
- Não duplicar componentes genéricos
- Não usar strings hardcoded
- Não quebrar arquitetura Feature-Based.
- Não mover responsabilidades entre camadas.
- Não adicionar dependências desnecessárias.
- Não possuir importações entre features.
- Sempre reutilizar padrões existentes.
- Sempre manter tipagem forte.
- Sempre utilizar TypeScript estrito.
- Sempre manter suporte a i18n.
- Sempre considerar permissões.
- Sempre registrar novo arquivo de tradução: o de feature em src/i18n/index.ts, o de widget em src/i18n/widgets.ts.
- Sempre documentar imports.
- Sempre extrair types e constantes do componentes.
- Cursor de mão só no que é clicável, e em todo o clicável: a regra de base está em `src/styles/interaction.css` (ADR 0001, adendo de 2026-12-16); `cursor-pointer` só nas exceções (cartão ou linha com `onClick`), e nunca no que não faz nada ao clicar.
- Navegação que só grava o estado da tela no endereço (abrir, ordenar, filtrar, período, aba) não rola a página: use `KEEP_SCROLL_NAVIGATION` (`shared/constants/screen-state-navigation.constant.ts`).
- Cada componente deve ter responsabilidade única;

---

# 4. Segurança

- Não utilizar variaveis de ambiente ou tokens hardcoded;

---

# 5. Testes Obrigatórios

- **Toda `lib/` e `mapper/` criada deve possuir um arquivo de teste unitário correspondente** (ex.: `business-hours.lib.ts` → `business-hours.lib.test.ts`, `my.mapper.ts` → `my.mapper.test.ts`).
- Testes devem cobrir fluxo principal, edge cases (valores vazios, nulos, limites) e cenários de erro.

---

# 6. Checklist antes de finalizar

- [ ] Possui tipagem forte
- [ ] Possui i18n
- [ ] Possui permissões
- [ ] Seguiu arquitetura feature-based
- [ ] Não criou dependência entre features
- [ ] Toda lib/mapper possui teste unitário
- [ ] Adicionou testes quando necessário
- [ ] Escreveu ou atualizou as regras de negócio e o ADR (ou adendo) **antes** do código (seção 7)
- [ ] Comentários que dependem de uma regra citam a seção do documento de regras
- [ ] Todo clicável tem cursor de mão, e o que não faz nada ao clicar não tem
- [ ] Estado da tela no endereço não leva a página ao topo

---

# 7. Documentação (ADRs e Regras de Negócio)

Diferente do `crm-frontend`, este projeto segue a mesma regra de documentação do `crm-backend`: **nenhuma funcionalidade começa sem os documentos**.

- **Documentos antes do código.** Antes de iniciar qualquer funcionalidade, tela ou mudança de comportamento, leia os documentos que já tratam do assunto. Se não existirem ou não cobrirem o que vai mudar, escreva primeiro o documento de regras de negócio e o ADR (ou o adendo) e só depois o código. Correção de texto, estilo ou bug que não muda regra não exige documento.
- **Onde ficam:**
  - ADRs: `docs/arquitetura/adr/NNNN-<slug-em-kebab-case>.md`, com `NNNN` sequencial e com zeros à esquerda.
  - Regras de negócio: `docs/produto/regras-negocio-<slug>.md`, com link para o ADR.
  - Issues nunca viram arquivo no repositório: são abertas no GitHub (`gh issue create`), com o modelo de `.github/ISSUE_TEMPLATE/` e o prefixo do título igual à label (`[Feature]` com `feature`, `[Bug]` com `bug`).
- **ADR novo ou adendo:** ADR novo só para uma decisão de arquitetura de verdade (um módulo novo, um modelo de dados ou de integração novo). Uma funcionalidade que estende uma regra de um ADR existente vira **adendo** nesse ADR, mais a atualização das regras de negócio. Um ADR por funcionalidade multiplica os lugares a manter em sincronia.
- **Cabeçalho do ADR, igual em todos:** um H1, uma tabela de quatro linhas e o `## Contexto`. Nada além disso entre o H1 e o `## Contexto` (sem `Status`, `Relacionado`, `Substitui` ou similares; relações entre ADRs vão no corpo ou em `## Referências`).

  ```md
  # ADR 0002 — Título curto da decisão

  |                   |                                                                           |
  | ----------------- | ------------------------------------------------------------------------- |
  | **Número do ADR** | 0002                                                                      |
  | **Título**        | Uma frase, até ~160 caracteres, com a decisão central                     |
  | **Data**          | 2026-12-14                                                                |
  | **Responsável**   | Nome da pessoa responsável pela decisão (nunca a ferramenta que escreveu) |

  ## Contexto
  ```

- **Corpo do ADR,** nesta ordem: `## Contexto`, `## Decisão` (com `###` numerados, uma por decisão), `## Consequências`, `## Alternativas consideradas` quando houve opção recusada e `## Referências` por último. Cerca de 100 linhas. O que o usuário vê (textos, fluxos, casos) vai para as regras de negócio, não para o ADR.
- **Adendo:** entra depois dos adendos existentes e antes de `## Referências`, como `## Adendo (AAAA-MM-DD) — resultado em minúsculas`, com uma ou duas frases de contexto, `### Decisão`, `### Consequências` e, se houver, `### Alternativas consideradas`. Cerca de 30 linhas.
- **Documento de regras de negócio:** H1 `# Produto — Regras de Negócio: <Tema>`; logo abaixo, um parágrafo `Decisões de arquitetura: [ADR NNNN](../arquitetura/adr/NNNN-....md) e adendos.`; `## 1. Objetivo` primeiro; subseções numeradas `### N.M.`; `## N. Referências` por último.
- **Seções numeradas são estáveis:** o código cita `(regras de Questões, §3.2)`. Nunca renumerar, juntar ou apagar uma seção numerada; encurte ou acrescente uma subseção no fim.
- **Citar no código:** o comentário que depende de uma regra cita a seção das regras de negócio. Cita o ADR só para uma razão técnica que não é regra.
- **Contrato com o backend:** as rotas de mock de cada feature seguem as regras de negócio. Quando o `student-backend` existir, as regras de negócio ficam lá e este repositório passa a citá-las; até lá, valem as daqui.
- **Idioma:** ADRs, regras de negócio, issues e PRs em português.

---

# 8. Git (Commits e Pull Requests)

- Commits no formato Conventional Commits: `<tipo>(<escopo opcional>): <descrição>`, com a descrição em português, no imperativo, em minúsculas e sem ponto final. Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `perf`, `build`. Um assunto por commit.
- O PR segue o `.github/PULL_REQUEST_TEMPLATE.md`, com todas as seções preenchidas. O título é uma frase em português sobre o que mudou para quem usa o sistema, e o corpo liga a issue que o PR fecha (`Closes #N`).
- O repositório é **público**: nada de dado pessoal, segredo ou token em código, commit, issue ou PR.
