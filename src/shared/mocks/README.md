# Mecanismo de demonstração por conta mockada (shared/mocks)

> Decisão: [ADR 0001](../../../docs/arquitetura/adr/0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md), que adota o mecanismo do ADR 0001 do `crm-frontend`. Regras de produto: [acesso e contas](../../../docs/produto/regras-negocio-acesso-e-contas.md), §4.

Este pacote é o **mecanismo central** do modo demonstração por conta demo. Ele
não conhece nenhum domínio — as rotas de cada feature moram **dentro da feature**
que é dona dos dados. Regra de fronteira (`AGENTS.MD`): `shared` nunca importa
`features`; `features` importa `shared/mocks`.

## Como funciona (visão de 30 segundos)

1. Alguém entra com uma conta demo (`aluno@demo.techlithy.com` ou
   `equipe@demo.techlithy.com`, senha em `mock-accounts/demo-accounts.ts`).
2. O login é **100% local**: forja a sessão (`demo-accounts` + `mock-session`),
   sem rede.
3. Toda requisição de API passa pelo `BaseController.makeRequest`. Quando
   `isMockSession()`, ele **não faz `fetch`**: espera a prontidão
   (`whenMockReady`), pergunta ao router de mocks e devolve a resposta local.
4. O bootstrap `registerDomainMocks()` (`src/app/mocks/index.ts`, chamado no
   `root-document.tsx`) só registra **como** carregar. Na primeira requisição
   demo, o chunk `src/app/mocks/domain-mocks.ts` é baixado: ele carrega a
   amostra, monta o mundo da demonstração e registra as rotas de cada domínio
   (ADR 0002, decisão 5). Quem só abre o login não baixa nada.
5. Sem rota registrada: GET responde envelope vazio e mutação responde sucesso
   genérico — nunca cai na API real. Em dev, um `console.info` lista o endpoint.
6. A faixa global `DemoSessionBanner` indica, nas duas áreas, que a sessão é
   fabricada.

## As rotas de mock são o contrato

Cada rota de mock é escrita como o endpoint que o `student-backend` vai expor
(ADR 0001, decisão 4): mesmo método, caminho, parâmetros e corpo, seguindo as
regras de negócio da feature. Todo filtro declarado é aplicado, e toda opção
publicada tem dado por trás.

## O que vive aqui

| Arquivo                          | Papel                                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `mock-router.lib.ts`             | Casamento de rota `METHOD /path/:param` com prioridade fixa > param.                                        |
| `mock-registry.ts`               | Registro de rotas + `resolveMockResponse` (fallback por verbo) + `resolveMockBody` (corpo cru de uma rota). |
| `mock-response.lib.ts`           | `jsonResponse`, `errorResponse`, `noContentResponse`, `paginate`, `paginateRows`, `EMPTY_LIST_ENVELOPE`.    |
| `mock-session.lib.ts`            | `isMockSession()`, `isDemoUser()`, `getActiveDemoAccount()`.                                                |
| `mock-accounts/demo-accounts.ts` | As contas demo (aluno e equipe), `demoUserFromAccount` e os nomes fictícios `DEMO_PEOPLE`.                  |
| `mock-people.lib.ts`             | `mockPerson`, `mockEmail` e `normalizeSearch`: pessoas fictícias determinísticas.                           |
| `mock-date.lib.ts`               | O relógio da demonstração: a âncora da semeadura e o relógio real da escrita.                               |
| `mock-contract.lib.ts`           | `guardMockContract` e `readMockBody`: recusam o corpo fora do contrato.                                     |
| `mock-readiness.lib.ts`          | `setMockLoader` e `whenMockReady`: a carga sob demanda dos mocks dos domínios.                              |
| `demo-random.lib.ts`             | `seededRandom`, `randomInt`, `hashText` e `demoUuid`: variação determinística, sem sorteio.                 |
| `mock.types.ts`                  | Tipos comuns do mecanismo.                                                                                  |
| `index.ts`                       | Barrel público — consuma **só** daqui.                                                                      |

## Registrando um mock de domínio (regra)

1. Crie `src/features/<dominio>/mock/` com:
   - `*-mock.routes.ts` — `export function register<Dominio>MockRoutes(): void` que
     chama `mockRoute` + `registerMockRoutes` do barrel;
   - `*-mock.lib.ts` — builders determinísticos (mesmos números a cada chamada);
   - `*-mock.store.ts` — **só quando há escrita**: estado da sessão (mutação
     afeta o GET seguinte).
2. Acrescente o `register<Dominio>MockRoutes` à lista de `src/app/mocks/index.ts`
   (direção app → feature).
3. Tipos: use os `types` da própria feature (nada de `shared` conhecer domínio).

### Corpo emprestado entre domínios

Um contrato pode **embutir** o corpo de outro endpoint. Quem precisa dele pede ao
**mecanismo** — `resolveMockBody({ endpoint: '/…' })` —, e não à feature vizinha,
o que seria uma dependência entre features (`AGENTS.MD`). Para isso, o handler da
rota emprestada devolve o **corpo** em vez da `Response`: o router embrulha em
JSON quando a chamada é HTTP, e entrega o valor cru quando alguém pede o corpo.

## Validação

- `npm run typecheck`
- `npm test`
- `npm run lint`

A guarda `mock-date-clocks.test.ts` confere que só o `mock-date.lib.ts` cria o
instante real e que só as semeaduras listadas nela ancoram o relógio.

## O mundo da demonstração do aluno (ADR 0002)

Além do mecanismo, `shared/mocks` guarda o mundo que as rotas do aluno
consultam. Ele é dono do fato, como o catálogo de leads no CRM, e o consumo é
pelo barrel `#/shared/mocks/demo-world`, que só as rotas de mock importam. Assim
o código dele fica fora do bundle principal.

| Pasta ou arquivo                     | Papel                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `seed/*.json`                        | A amostra do simulador antigo, gravada por `scripts/mock-seed/build-mock-seed.mjs`. Não editar à mão.   |
| `demo-catalog/demo-catalog.lib.ts`   | Carrega cada JSON sob demanda, valida pelo schema e monta os simulados da demonstração.                 |
| `demo-student/demo-history.lib.ts`   | O histórico fabricado do aluno demo: quatro semanas, a partir do relógio da demonstração.               |
| `demo-student/demo-crowd.lib.ts`     | Os 30 alunos fictícios: estatística das questões, comentários e placar semanal.                         |
| `demo-student/demo-student.store.ts` | O que a sessão escreve, no `localStorage`, com versão e "restaurar" (regras de cursos e recorte, §7.4). |
| `demo-world/demo-world.lib.ts`       | Junta tudo uma vez por carregamento; `readDemoStudent` e `updateDemoStudent` para as rotas.             |

Para gerar a amostra de novo (o resultado é idêntico a cada execução):

```bash
node scripts/mock-seed/build-mock-seed.mjs ../old-project/entregas/simulador
```

O teste `demo-catalog/seed.schema.test.ts` confere o contrato, as referências
e o teto de 1,5 MB.

Veja o glossário em `glossario.md` para os termos do mecanismo.
