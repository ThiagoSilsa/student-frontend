# ADR 0001 — Protótipo sobre o esqueleto do crm-frontend, com modo de demonstração

|                   |                                                                                                                                                                              |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Número do ADR** | 0001                                                                                                                                                                         |
| **Título**        | O student-frontend nasce de uma cópia podada do crm-frontend e roda como protótipo no modo de demonstração do CRM; as rotas de mock são o contrato do futuro student-backend |
| **Data**          | 2026-12-14                                                                                                                                                                   |
| **Responsável**   | Thiago Santos                                                                                                                                                                |

## Contexto

O produto é uma plataforma B2C de estudo para concursos, com área do aluno e backoffice da equipe. Antes de existir backend, o produto evolui como **protótipo navegável**, discutido tela a tela com o responsável. O repositório começou de um template do TanStack Start, mas o padrão de código, arquitetura e aparência que a equipe já usa é o do `crm-frontend`: arquitetura por feature, tema, componentes, layout com sidebar, i18n e um **modo de demonstração** maduro, em que uma conta demo abre uma sessão 100% local e um roteador de mocks responde no lugar da API (ADR 0001 do `crm-frontend`).

Atualizar o template peça por peça até chegar ao padrão do CRM custaria mais e divergiria em detalhes. Além disso, o `crm-frontend` não exige documentação antes do código; este projeto exige, como o `crm-backend`.

## Decisão

### 1. Base: cópia podada do crm-frontend

O repositório é refeito a partir do `crm-frontend` (stack, configuração, tema, componentes genéricos, layouts, i18n e o mecanismo de demonstração). Sai tudo o que é domínio do CRM: leads, funil, canais, caixa de entrada, IA, empresa, unidades, sessão de suporte e sessão de implantação. `src/styles/globals.css` é copiado e nunca editado.

### 2. Dois papéis no lugar dos papéis do CRM

A sessão tem um papel, `STUDENT` ou `STAFF`, e uma lista de permissões (`permissionCodes`). Não há empresa nem unidade na sessão nem no token. O aluno entra na área do aluno (`main-layout`); a equipe entra no backoffice (`backoffice-layout`), com o menu recortado por permissão. As regras estão em [regras de acesso e contas](../../produto/regras-negocio-acesso-e-contas.md).

### 3. Modo de demonstração do CRM, sem mudar o mecanismo

Continua valendo o mecanismo do ADR 0001 do CRM: login demo 100% local, `BaseController` sem `fetch` numa sessão demo, roteador de mocks em `shared/mocks`, rota sem mock nunca chega à rede (GET vazio, escrita com sucesso genérico), mock de domínio dentro de cada feature em `features/<feature>/mock/`, registro das rotas no bootstrap de `src/app/mocks`. Muda só o catálogo de contas: duas contas, aluno e equipe.

### 4. As rotas de mock são o contrato do student-backend

Cada rota de mock é escrita como o endpoint que o `student-backend` vai expor: mesmo método, caminho, parâmetros e corpo. Vale a fidelidade do ADR 0002 do CRM: todo filtro declarado é aplicado e toda opção publicada tem dado por trás. Quando o backend existir, as telas trocam de fonte sem mudar.

### 5. Documentos antes do código

Toda funcionalidade começa pelas regras de negócio (`docs/produto/regras-negocio-<slug>.md`) e pelo ADR novo ou pelo adendo (`AGENTS.MD`, seção 7). O código cita a seção das regras de que depende.

## Consequências

- Mesma stack e mesmo visual do CRM; o que se aprende num repositório vale no outro.
- O código copiado do CRM cita o ADR 0001 do CRM em comentários. Essas citações continuam válidas: este ADR adota aquele mecanismo, e o ADR do CRM fica em `## Referências`.
- Sem backend, sem rede e sem dado real: o protótipo pode ser apresentado em qualquer ambiente.
- O protótipo carrega dependências e componentes genéricos que ainda não usa. A poda remove o que fica sem uso; o resto é mantido para as próximas fases.
- O que o modo de demonstração guarda entre recarregamentos (o CRM zera tudo no F5) será decidido no adendo do modelo de dados.

## Alternativas consideradas

- **Atualizar o template peça por peça:** recusada; mais trabalho e divergência garantida do padrão do CRM.
- **Backend junto desde o início:** recusada; o produto ainda está em discussão, e o protótipo com mock muda mais rápido.
- **Mock por MSW ou service worker:** recusada pelos mesmos motivos do ADR 0001 do CRM; o `BaseController` já é o gargalo único.
- **Manter as três contas do CRM (admin, gerente, atendente):** recusada; o produto tem dois papéis.

## Referências

- ADR 0001 do `crm-frontend`: modo de demonstração por conta mockada (`crm-frontend/docs/arquitetura/adr/0001-modo-demonstracao-por-conta-mockada.md`).
- ADR 0002 do `crm-frontend`: o mock espelha o contrato.
- Guia do mecanismo: `src/shared/mocks/README.md`.
- [Regras de negócio: acesso e contas](../../produto/regras-negocio-acesso-e-contas.md).
- `AGENTS.MD`, seção 7.
