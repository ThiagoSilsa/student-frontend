# DemoSessionBanner — Faixa global

## Objetivo

Faixa que identifica a **sessão de demonstração** em toda tela logada, na área
do aluno e no backoffice: enquanto a sessão é demo, o dado exibido é fabricado
e isso precisa ficar explícito (`docs/produto/regras-negocio-acesso-e-contas.md`,
§4.2). A faixa é deliberadamente difícil de ignorar: fica no topo do
conteúdo, não tem botão de fechar e só some quando a sessão deixa de ser demo
(logout ou troca para uma conta real).

O componente é burro de propósito: não conhece rota, não busca nada e não guarda
estado. Ele lê a conta demo ativa (`getActiveDemoAccount`) e, quando existe,
renderiza a faixa com o texto do namespace i18n `demoSession`.

---

## Responsabilidades

### O componente **faz**:

- Renderizar a faixa (`role="status"`) com o título, a descrição e o perfil da conta demo
- Manter-se visível em todas as telas da sessão demo, sem oferecer como fechar
- Expor o nó da faixa para o layout medir (`ref`)

### O componente **não faz**:

- ❌ Decidir se a colocação é `static` ou `sticky` por prop — é regra de breakpoint
- ❌ Medir a própria altura nem publicar `--app-content-offset`
- ❌ Buscar dados, conhecer rotas ou guardar estado
- ❌ Ser fechável, minimizável ou dispensável

---

## Posicionamento por breakpoint

| Breakpoint     | Posição                           | Classe               |
| -------------- | --------------------------------- | -------------------- |
| Abaixo de `md` | No fluxo, logo abaixo da navbar   | (nenhuma de posição) |
| `md` e acima   | Presa no topo da área de conteúdo | `md:sticky md:top-0` |

**No celular ela rola junto com a página.** Um elemento `sticky` opaco cobre,
por definição, tudo que passa por baixo dele: no CRM, de onde o componente veio,
a faixa cobria o topo dos quadros, os filtros e as listas conforme a página
rolava. No fluxo, o conteúdo começa abaixo dela e nada fica escondido.

**No desktop nada mudou:** a faixa continua presa no topo, porque lá a área de
conteúdo é larga e alta o bastante para a faixa não competir com o conteúdo.

O preço, aceito e explícito: no celular, em páginas que rolam, a faixa sai de
vista ao descer. A garantia da regra §4.2 passa a ser "presente no topo de
todas as telas", e não "presa na tela o tempo todo". Manter a faixa sempre à
vista **e** sem cobrir exigiria pôr o conteúdo para rolar dentro de um contêiner
próprio abaixo dela (um app shell no mobile) — refactor de shell recusado nesta
rodada.

`z-20` mantém a faixa abaixo de overlay e modal (`z-50`): a folha, o diálogo e o
toast cobrem a faixa, e não o contrário.

---

## O contrato `--app-content-offset`

A altura do chrome (navbar do mobile + faixa) é publicada numa variável CSS
porque as telas que se dimensionam pela viewport precisam descontá-la. Sem isso,
cada tela repetia um número fixo (`3.5rem` ou `56px`) e continuava medindo o
viewport como se a faixa não existisse.

### Quem publica

`useContentOffset(isMobile)`, em `widgets/main-layout/hooks`, usado pelo
`MainLayout`. A conta em si é a lib pura `buildContentOffset`
(`widgets/main-layout/lib/content-offset.ts`):

| Cenário                  | Valor publicado                    |
| ------------------------ | ---------------------------------- |
| Mobile, com sessão demo  | `calc(3.5rem + <altura da faixa>)` |
| Mobile, sessão real      | `3.5rem`                           |
| Desktop, com sessão demo | `<altura da faixa>`                |
| Desktop, sessão real     | `0px`                              |

A faixa tem altura de conteúdo — o texto quebra em tela estreita e o idioma mais
longo muda a conta —, então a altura é **medida**, não prometida: a primeira
medição acontece num `useLayoutEffect` (antes do paint, para a página não pular)
e é reavaliada por `ResizeObserver`.

### Onde a variável mora

No `:root` (`document.documentElement`), escrito por `document.documentElement.style`
e limpo quando o layout desmonta — **não** no `<main>`.

O motivo é overlay em **portal**: uma folha lateral (`Sheet` do Radix) é
montada no `document.body`, fora do `<main>`. Uma variável declarada no
elemento não chegaria lá, e a folha cairia no fallback `0px` justamente onde a
conta é mais crítica (ela iria a `100dvh` e cobriria navbar e faixa). No `:root`
a herança alcança o `<main>` e tudo que um portal montar.

### Quem consome

- `PageLayout`: a base usa `min-h-[calc(100dvh-var(--app-content-offset,0px))]` e
  o modo `fill` acrescenta a mesma fórmula como `height` — telas que rolam por
  dentro pedem o modo cheio;
- qualquer tela ou folha que se dimensione pela viewport.

### Fora do layout principal

`var(--app-content-offset, 0px)` — o fallback `0px` cobre as páginas que não
passam pelo `MainLayout` (login e 404). Elas não têm chrome: o resultado é
idêntico ao de antes da variável existir.

O `BackofficeLayout` também mostra a faixa, mas ainda não publica o offset: as
telas do backoffice estão em construção e nenhuma se dimensiona pela viewport.
Quando alguma precisar, o layout passa a usar o mesmo hook.

### O que **não** entra na conta

Uma barra de abas própria de uma tela é **conteúdo** dessa tela, não chrome.
Quem a tem desconta por cima do offset, e o valor segue explícito na classe da
tela — com comentário no lugar explicando por quê.

---

## Estrutura

```text
shared/
└── components/
    └── demo-session-banner/
        ├── components/
        │   ├── demo-session-banner.tsx       # Componente
        │   └── demo-session-banner.test.tsx  # Contrato da faixa
        ├── docs/
        │   └── demo-session-banner.md        # Este arquivo
        ├── i18n/
        │   ├── pt.json                       # Textos (namespace demoSession)
        │   └── en.json
        └── index.ts                          # Barrel export
```

---

## Propriedades

| Prop  | Tipo                             | Descrição                                                         |
| ----- | -------------------------------- | ----------------------------------------------------------------- |
| `ref` | `Ref<HTMLDivElement>` (opcional) | Nó da faixa, para o layout medir a altura que o conteúdo desconta |

---

## Fluxo de dados

```mermaid
flowchart TD
    Auth[Sessão do usuário] --> Demo{É conta demo?}
    Demo -->|não| Nada[Não renderiza nada]
    Demo -->|sim| Faixa[DemoSessionBanner - role=status]
    Faixa -->|ref| Hook[useContentOffset]
    Layout[MainLayout - isMobile, altura medida] --> Hook
    Hook -->|buildContentOffset| Var["--app-content-offset no :root"]
    Var --> PageLayout[PageLayout: base e modo fill]
    Var --> Folhas[Folhas em portal]
    PageLayout -->|"var(..., 0px) fora do MainLayout"| Fora[Páginas sem chrome]
```

---

## Testes

- `demo-session-banner.test.tsx` — presença na sessão demo, ausência fora dela,
  ausência de botão de fechar e a **posição por breakpoint** (`static` no mobile,
  `sticky top-0` no desktop).
- `content-offset.test.ts` — a conta pura, caso a caso (mobile/desktop ×
  faixa/sem faixa, altura fracionária, altura zero ou inválida).
- `use-content-offset.test.tsx` — o que o componente não pode provar: a
  publicação no `:root`, o valor por cenário e a limpeza no unmount.
- `page-layout.test.tsx` — a fórmula na base e no modo de altura cheia.

A não-sobreposição visual (faixa sobre cards, métricas, filtros e listas) não se
prova em happy-dom: confere-se em navegador, com a conta demo, em celular e
desktop.
