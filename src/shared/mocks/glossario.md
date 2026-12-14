# Glossário — demonstração por conta mockada

> Referência: [ADR 0001](../../../docs/arquitetura/adr/0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md) e [regras de acesso e contas](../../../docs/produto/regras-negocio-acesso-e-contas.md), §4.

| Termo                       | Significado                                                                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Conta demo**              | Credencial `@demo.techlithy.com` que abre sessão 100% local. Perfis: `student` (aluno) e `staff` (equipe, com todas as permissões) — `mock-accounts/demo-accounts.ts`. |
| **Sessão mock / demo**      | Sessão forjada no login demo; `isMockSession()` devolve `true` nela. É a única chave de ativação do modo.                                                              |
| **BaseController**          | Interceptor central: quando `isMockSession()`, responde pelo router de mocks em vez de `fetch`.                                                                        |
| **Router de mocks**         | Casador `METHOD /path/:param` com prioridade fixa > param (`mock-router.lib.ts`).                                                                                      |
| **`registerDomainMocks`**   | Bootstrap em `src/app/mocks/index.ts` que agrega as rotas de cada domínio (direção app → feature).                                                                     |
| **Mock de domínio**         | Rotas + builders + store de uma feature, dentro de `features/<dominio>/mock/`. A feature é dona. As rotas são o contrato do `student-backend`.                         |
| **Corpo emprestado**        | Corpo de uma rota pedido por outro domínio pelo mecanismo (`resolveMockBody`), porque o contrato o embute. Evita importar a feature vizinha (`AGENTS.MD`).             |
| **Envelope vazio**          | Resposta padrão para GET sem rota registrada (`EMPTY_LIST_ENVELOPE`). Mutação sem rota responde sucesso genérico.                                                      |
| **Builder determinístico**  | Gera os mesmos números a cada chamada (nada de `Math.random`): permite comparar a tela antes e depois.                                                                 |
| **Store da sessão**         | Escritas de uma sessão demo: persistem nos GETs seguintes.                                                                                                             |
| **Faixa global**            | `DemoSessionBanner`, nas duas áreas, indica que a sessão é fabricada (namespace i18n `demoSession`).                                                                   |
| **Filtro espelhado**        | Filtro declarado no contrato e aplicado pelo mock com a semântica das regras de negócio, antes de qualquer agrupamento. Declarado e não aplicado é defeito.            |
| **Opção publicada**         | Um valor que a tela oferece (a disciplina de um filtro, o curso de um seletor). Toda opção publicada tem dado por trás; uma opção que só produz tela vazia é defeito.  |
| **Relógio da demonstração** | A semeadura ancora no carregamento (`anchorDemoClock`/`demoNow`); a escrita da sessão usa o relógio real (`realNowIso`). As datas acompanham o dia da apresentação.    |
