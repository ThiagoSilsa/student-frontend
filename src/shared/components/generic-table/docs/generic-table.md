# GenericTable

## Objetivo

Componente genérico baseado em **TanStack Table** para exibição de dados tabulares. Reutilizável entre diferentes features do sistema, como Unidades, Itens de Interesse, Leads, Usuários, Turmas etc.

A **única responsabilidade** do componente é renderizar uma tabela HTML a partir de dados e configurações recebidas por props — ele **não conhece** APIs, entidades, rotas ou regras de negócio.

---

## Responsabilidades

### O componente **faz**:

- Renderizar tabela HTML (`<table>`) com `<thead>` e `<tbody>`
- Renderizar colunas recebidas por configuração (`ColumnDef<TData>[]`)
- Renderizar filtros recebidos por composição (`filters: ReactNode`)
- Renderizar ações extras na toolbar (`toolbar: ReactNode`)
- Exibir **loading state** com skeletons
- Exibir **empty state** customizável
- Exibir **paginação** server-side (com seletor de page size)
- Disparar callbacks de paginação (`onPageChange`, `onPageSizeChange`)
- Disparar callbacks de ordenação (`onSortingChange`)
- Exibir indicadores visuais de ordenação (setas ascendente/descendente)

### O componente **não faz**:

- ❌ Fazer requisições HTTP
- ❌ Conhecer APIs ou endpoints
- ❌ Conhecer entidades específicas (Unit, Lead, User etc.)
- ❌ Conhecer TanStack Router ou Search Params
- ❌ Conter regras de negócio
- ❌ Gerenciar estado interno de paginação ou ordenação (tudo via props)

---

## Estrutura

```text
shared/
└── components/
    └── generic-table/
        ├── components/
        │   ├── generic-table.tsx        # Componente principal
        │   ├── table-header.tsx         # Header da tabela (<thead>)
        │   ├── table-body.tsx           # Body da tabela (<tbody>)
        │   ├── table-toolbar.tsx        # Toolbar (filtros + ações)
        │   ├── table-pagination.tsx     # Paginação server-side
        │   ├── table-loading.tsx        # Skeleton loading
        │   └── table-empty.tsx          # Estado vazio
        ├── constants/
        │   └── generic-table.constants.ts # Opções e padrão do tamanho de página
        ├── hooks/
        │   └── use-generic-table-search.ts # Hook de URL (paginação + sorting)
        ├── lib/
        │   └── generic-table-limit.lib.ts # página da URL de volta às opções
        ├── types/
        │   └── generic-table.types.ts   # Tipos e interfaces
        ├── docs/
        │   └── generic-table.md         # Documentação
        └── index.ts                     # Barrel export
```

---

## Fluxo de Dados

```mermaid
flowchart LR
    Feature[Feature<br>ex: unit-management] -->|data, columns, callbacks| GenericTable
    GenericTable -->|onPageChange / onPageSizeChange| Feature
    GenericTable -->|onSortingChange| Feature

    subgraph GenericTable [GenericTable]
        direction TB
        Toolbar[TableToolbar] --> Table[TanStack Table]
        TableHeader[TableHeader] --> Table
        TableBody[TableBody] --> Table
        Table --> Pagination[TablePagination]
        Loading[TableLoading] -.->|quando loading=true| Table
        Empty[TableEmpty] -.->|quando data vazio| Table
    end

    subgraph Hook [useGenericTableSearch]
        URL[(URL<br/>search params)] -->|limit, offset, sortBy, sortOrder| Hook
        Hook -->|pageIndex, pageSize, sorting| GenericTable
        Hook -->|onPageChange, onPageSizeChange, onSortingChange| GenericTable
    end
```

### Fluxo detalhado

1. A **feature** utiliza `useGenericTableSearch` para ler `limit`, `offset`, `sortBy` e `sortOrder` da URL
2. O hook converte esses parâmetros para `pageIndex`/`pageSize`/`sorting` (formato TanStack Table)
3. A feature realiza as queries (React Query) com os parâmetros de paginação/ordenação
4. A feature define as colunas (`ColumnDef<TData>[]`) com acesso (`accessorKey`/`accessorFn`) e renderização (`cell`), além de `enableSorting` e `size` para largura
5. A feature passa `data`, `columns`, `total`, `pageIndex`, `pageSize`, `sorting` e callbacks para o `GenericTable`
6. O `GenericTable` configura o `useReactTable` com `manualPagination: true`, `manualSorting: true` e `rowCount: total`
7. O usuário interage com a tabela (paginação, ordenação)
8. O `GenericTable` dispara os callbacks — o hook atualiza os search params da URL
9. A feature re-executa a query com os novos parâmetros e passa os novos dados

Os filtros da feature mudam a URL por `updateSearch(params)`, que volta à primeira página. `updateSearch(params, { replace: true })` troca a entrada do histórico em vez de empilhar outra: serve à limpeza que a tela faz sozinha, para o Voltar não voltar ao endereço de antes.

---

## Props

```ts
type GenericTableProps<TData> = {
  data: TData[]
  columns: ColumnDef<TData>[]
  loading?: boolean
  total: number
  pageIndex: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  sorting?: SortingState
  onSortingChange?: OnChangeFn<SortingState>
  filters?: ReactNode
  toolbar?: ReactNode
  emptyState?: ReactNode
  enableSorting?: boolean
}
```

| Prop               | Tipo                       | Obrigatório | Descrição                                |
| ------------------ | -------------------------- | ----------- | ---------------------------------------- |
| `data`             | `TData[]`                  | ✅          | Dados a serem exibidos                   |
| `columns`          | `ColumnDef<TData>[]`       | ✅          | Definição das colunas (TanStack Table)   |
| `loading`          | `boolean`                  | ❌          | Estado de carregamento                   |
| `total`            | `number`                   | ✅          | Total de registros no backend            |
| `pageIndex`        | `number`                   | ✅          | Índice da página atual (0-based)         |
| `pageSize`         | `number`                   | ✅          | Quantidade de itens por página           |
| `onPageChange`     | `(page: number) => void`   | ✅          | Callback ao mudar de página              |
| `onPageSizeChange` | `(size: number) => void`   | ✅          | Callback ao alterar page size            |
| `sorting`          | `SortingState`             | ❌          | Estado de ordenação atual (do hook)      |
| `onSortingChange`  | `OnChangeFn<SortingState>` | ❌          | Callback ao alterar ordenação (do hook)  |
| `filters`          | `ReactNode`                | ❌          | Filtros renderizados por composição      |
| `toolbar`          | `ReactNode`                | ❌          | Ações extras na toolbar                  |
| `emptyState`       | `ReactNode`                | ❌          | Estado vazio customizado                 |
| `enableSorting`    | `boolean`                  | ❌          | Habilita ordenação nas colunas           |
| `footer`           | `ReactNode`                | ❌          | Linhas fixas no `<tfoot>`, após os dados |
| `contentClassName` | `string`                   | ❌          | Classes do bloco; `py-0` tira o `py-6`   |
| `rowAsButton`      | `boolean`                  | ❌          | `false`: linha clicável que não é botão  |

A chave de cada linha é a posição dela. Uma tela que tira ou reordena linhas no lugar passa `getRowId` (por exemplo, `(user) => user.id`), para o estado de uma linha, como um menu aberto, não passar à linha que ocupou o lugar dela.

---

## Paginação

A paginação é **server-side**. O componente usa:

```ts
manualPagination: true
rowCount: total
```

O modelo de paginação usa **pageIndex** (0-based) e **pageSize**, que é o padrão do TanStack Table. A feature é responsável por converter esses valores para os parâmetros que a API espera (ex: `offset = pageIndex * pageSize`, `limit = pageSize`).

### Comportamento

- O controle de page size oferece as opções de `GENERIC_TABLE_LIMIT_OPTIONS`: `[10, 20, 30, 50]`
- Sem `limit` na URL, o `useGenericTableSearch` usa `GENERIC_TABLE_DEFAULT_LIMIT` (10)

> O maior é 50 porque as listagens do backend cortam o `limit` em 50. Página
> que guarda a página na URL monta o `validateSearch` com
> `genericTableSearchSchema` e junta `stripListPageDefaults` com o mesmo padrão
> (veja o exemplo em [Rota](#rota)). O primeiro devolve o `limit` às opções
> (`normalizeGenericTableLimit`) e põe o `offset` no começo de uma página desse
> `limit` (`alignPageOffset`); o segundo tira da URL a página que vale o
> padrão. Sem isso, um endereço com `limit=15` deixa o seletor em branco, e
> `offset=15` com `limit=10` mostra "página 2" com as linhas 16 a 25. A tela
> que tem outro padrão passa a própria constante, como o Treinamento com
> `TRAINING_TEAM_PAGE_SIZE`.

- A paginação é oculta quando `total === 0`
- Botões de primeira/anterior/próxima/última página

---

## Ordenação

A ordenação é **server-side** e integrada com a URL via `useGenericTableSearch`. Quando o usuário clica no header de uma coluna ordenável, o hook atualiza os search params da URL com `sortBy` e `sortOrder`, e reseta o `offset` para 0.

### Controle via URL

```text
?sortBy=weight&sortOrder=ASC
?sortBy=weight&sortOrder=DESC
```

### Indicadores visuais

- `⇅` — sem ordenação ativa (opaco 30%)
- `▲` — ascendente
- `▼` — descendente

### Como usar na feature

```tsx
const { pageIndex, pageSize, sorting, onPageChange, onPageSizeChange, onSortingChange } =
  useGenericTableSearch({
    path: '/management/unit/$unitId',
    search,
  })

return (
  <GenericTable
    data={items}
    columns={columns}
    sorting={sorting}
    onSortingChange={onSortingChange}
    enableSorting
    // ...
  />
)
```

### Rota

A rota deve validar os parâmetros `sortBy` e `sortOrder`. O `limit` e o
`offset` vêm do helper:

```ts
validateSearch: genericTableSearchSchema(
  {
    sortBy: z.string().optional(),
    sortOrder: z.enum(['ASC', 'DESC']).optional(),
  },
  GENERIC_TABLE_DEFAULT_LIMIT,
),
search: { middlewares: [stripListPageDefaults(GENERIC_TABLE_DEFAULT_LIMIT)] },
```

---

## Filtros

Filtros são recebidos por composição via a prop `filters`. A tabela apenas os renderiza — a lógica de busca, debounce e estado pertence à feature.

```tsx
<GenericTable
  columns={columns}
  data={data}
  filters={
    <>
      <SearchInput />
      <StatusFilter />
    </>
  }
/>
```

---

## Largura das Colunas

O `GenericTable` respeita a propriedade `size` da definição da coluna (`ColumnDef`) para definir a largura do `<th>` e `<td>` via `style.width`.

```ts
columnHelper.accessor('name', {
  header: 'Nome',
  size: 200, // largura em pixels
})
```

Se `size` não for definido, a coluna se ajusta automaticamente ao conteúdo (`width: auto`).

> **Nota:** Para um layout de tabela responsivo com larguras fixas, a tabela usa `table-layout: auto` (padrão do navegador). Se precisar de larguras estritas, considere adicionar `table-layout: fixed` via CSS.

### Título à direita nas colunas de número

`meta.align: 'right'` alinha o título do cabeçalho à direita, com a seta de ordenação junto dele, como as células de número. O `className` no `meta` não serve para isso: o `SortableHeader` envolve o título numa linha flex, que ignora o `text-right` do `<th>`.

```ts
{
  id: 'waiting',
  header: t('queues.columns.waiting'),
  size: 112,
  meta: { align: 'right' },
  cell: ({ row }) => <span className="block text-right tabular-nums">{row.original.waiting}</span>,
}
```

As tabelas de Filas e de Por empresa da Home do backoffice usam a opção.

### Colunas em tela estreita

`meta.hideBelow` esconde a coluna inteira abaixo de um breakpoint (`'md'`, `'lg'` ou `'2xl'`): o cabeçalho, as células e o `<col>`. O `<col>` precisa sumir junto: com `table-fixed`, um `<col>` visível reservaria a largura da coluna escondida, e a tabela transbordaria no celular. Por isso esconder com `meta.className` não basta.

```ts
{
  id: 'city',
  header: t('list.columns.city'),
  size: 130,
  meta: { hideBelow: 'md' },
  cell: ({ row }) => row.original.city,
}
```

### Colunas em tabela estreita

`meta.hideBelowContainer` esconde a coluna pela largura da própria tabela, e não da tela (`'2xl'` é 672 px, `'3xl'` 768 px e `'4xl'` 896 px). Serve à tabela que fica dentro de um card ou de uma seção: quando o menu lateral e o menu da página aparecem, ela fica bem mais estreita que a tela, e o `hideBelow` deixaria a tabela transbordar. O contêiner da tabela se chama `generic-table`, e uma célula pode usar o mesmo nome para mostrar o que a coluna escondida mostraria, como `@3xl/generic-table:hidden`.

A coluna sem `size` recebe os 150 px padrão do TanStack, e a largura que sobra se divide entre todas na proporção. `meta.fill` deixa uma coluna, como a do nome, com toda a sobra, e as outras ficam no `size`.

A lista de campanhas do WhatsApp (`chat-whatsapp/hooks/use-whatsapp-campaign-columns.tsx`) usa os três degraus, deixa o nome com a sobra (`fill`) e mostra o agendamento embaixo da situação enquanto a coluna da data está escondida.

A lista de unidades (`unit-management/config/unit-columns.tsx`) faz o mesmo ao lado do menu da página: a cidade vai embaixo do nome enquanto a coluna dela está escondida.

### Controles dentro da linha clicável

Com `onRowClick`, o clique ou a tecla que começa num controle da linha (botão, link, campo, item de menu) fica com ele e não abre a linha. Vale também para o evento de um portal aberto a partir da célula, que o React faz subir até a linha. A coluna não precisa parar o evento à mão.

A linha clicável vira um botão, com foco e Enter. Quando ela tem botões próprios, `rowAsButton={false}` a mantém clicável pelo mouse sem virar botão, porque botões dentro de um botão somem para o leitor de tela. Nesse caso, uma coluna põe na célula o botão que abre a linha, como o nome.

---

## Colunas

As definições de colunas pertencem à **feature consumidora**. Exemplo:

```text
features/
└── unit-management/
    └── config/
        └── unit-columns.ts
```

```ts
import { createColumnHelper } from '@tanstack/react-table'
import type { Unit } from '../types/unit.types'

const columnHelper = createColumnHelper<Unit>()

export const unitColumns = [
  columnHelper.accessor('name', {
    header: 'Nome',
  }),
  columnHelper.accessor('city', {
    header: 'Cidade',
  }),
  columnHelper.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => (
      <Badge variant={getValue() ? 'default' : 'secondary'}>
        {getValue() ? 'Ativo' : 'Inativo'}
      </Badge>
    ),
  }),
]
```

---

## Loading

Quando `loading={true}`, a tabela exibe skeletons no formato de linhas. O número de linhas skeletons é controlado internamente (padrão: 5), e o número de colunas é inferido automaticamente do array `columns`.

---

## Empty State

Quando `loading` é `false` e `data` está vazio, o componente renderiza o `emptyState` customizado. Se nenhum for fornecido, nada é exibido.

```tsx
<GenericTable
  columns={columns}
  data={[]}
  total={0}
  emptyState={
    <div>
      <p className="font-medium">Nenhum resultado encontrado</p>
      <p className="text-muted-foreground text-sm">Tente ajustar os filtros.</p>
    </div>
  }
/>
```

---

## Exemplo de Uso Completo

### Columns (ex: `class-management`)

```tsx
const columns: ColumnDef<InterestItem>[] = [
  {
    accessorKey: 'name',
    header: 'Item',
    enableSorting: true,
  },
  {
    accessorKey: 'weight',
    header: 'Peso',
    enableSorting: true,
  },
  {
    accessorKey: 'isActive',
    header: 'Ativo',
    cell: ({ row }) => (
      <ToggleSwitch
        checked={row.original.isActive}
        onToggle={() => handleToggle(row.original.id)}
      />
    ),
  },
]
```

### Com search params do TanStack Router (via `useGenericTableSearch`)

```tsx
// Hooks
import { useGenericTableSearch } from '#/shared/components/generic-table'

export function InterestItemsPage({ unitId }: { unitId: string }) {
  const search = Route.useSearch()

  const { pageIndex, pageSize, sorting, onPageChange, onPageSizeChange, onSortingChange } =
    useGenericTableSearch({
      path: '/management/unit/$unitId',
      search,
    })

  const { data, isLoading } = useInterestItemsQuery({
    unitId,
    limit: search.limit,
    offset: search.offset,
    sortBy: search.sortBy,
    sortOrder: search.sortOrder,
  })

  return (
    <GenericTable
      data={data?.items ?? []}
      columns={columns}
      loading={isLoading}
      total={data?.total ?? 0}
      pageIndex={pageIndex}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      sorting={sorting}
      onSortingChange={onSortingChange}
      enableSorting
      filters={<StatusFilter />}
    />
  )
}
```

---

## Integração com Features

Toda lógica permanece na feature:

- **Queries** — React Query com parâmetros de paginação/ordenação
- **Mutations** — create, update, delete com invalidação de cache
- **Search Params** — sincronização com URL via `useGenericTableSearch`
- **Filtros** — estado, busca com debounce, onChange
- **Handlers** — toggle, editar, excluir
- **Transformações** — mappers de dados
- **Definição de colunas** — `ColumnDef[]` específico da entidade (com `enableSorting`, `size`, `meta`)

O `GenericTable` é apenas uma **camada visual reutilizável** sobre o TanStack Table.

### Componentes internos

| Componente        | Descrição                       |
| ----------------- | ------------------------------- |
| `TableHeader`     | Renderiza `<thead>` com sorting |
| `TableBody`       | Renderiza `<tbody>` com células |
| `TableToolbar`    | Toolbar com filtros e ações     |
| `TablePagination` | Paginação server-side           |
| `TableLoading`    | Skeleton rows durante loading   |
| `TableEmpty`      | Estado vazio customizável       |

### Hook

| Hook                    | Descrição                                                                      |
| ----------------------- | ------------------------------------------------------------------------------ |
| `useGenericTableSearch` | Gerencia paginação (`offset`/`limit`) e sorting (`sortBy`/`sortOrder`) via URL |
