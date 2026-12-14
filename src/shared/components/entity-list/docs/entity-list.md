# EntityList

## Objetivo

Componente genérico para exibição de dados em formato de **grid de cards**. Reutilizável entre diferentes features do sistema, como Unidades, Usuários, Turmas etc.

A **única responsabilidade** do componente é renderizar uma grade de cards a partir de dados e configurações recebidas por props — ele **não conhece** APIs, entidades, rotas ou regras de negócio.

---

## Responsabilidades

### O componente **faz**:

- Renderizar grid de cards (`<div>` com CSS Grid) com um item renderizado por entrada
- Renderizar filtros recebidos por composição (`filters: ReactNode`)
- Renderizar ações extras na toolbar (`toolbar: ReactNode`)
- Exibir **loading state** com skeletons em formato de cards
- Exibir **empty state** customizável em container estilizado
- Exibir **paginação** server-side (opcional, com seletor de page size)
- Disparar callbacks de paginação (`onOffsetChange`, `onLimitChange`)

### O componente **não faz**:

- ❌ Fazer requisições HTTP
- ❌ Conhecer APIs ou endpoints
- ❌ Conhecer entidades específicas (Unit, Lead, User etc.)
- ❌ Conhecer TanStack Router ou Search Params
- ❌ Conter regras de negócio
- ❌ Gerenciar estado interno de paginação (tudo via props)
- ❌ Ordenação (diferente do GenericTable, não há colunas ordenáveis)

---

## Estrutura

```text
shared/
└── components/
    └── entity-list/
        ├── components/
        │   ├── entity-list.tsx            # Componente principal
        │   ├── entity-list-toolbar.tsx    # Toolbar (filtros + ações)
        │   ├── entity-list-pagination.tsx # Paginação server-side
        │   ├── entity-list-loading.tsx    # Skeleton loading (cards)
        │   ├── entity-list-empty.tsx      # Estado vazio
        │   └── entity-list-grid.tsx       # Grid container
        ├── hooks/
        │   └── use-entity-list-search.ts  # Hook de URL search params
        ├── lib/
        │   └── entity-list-limit.lib.ts   # página da URL de volta às opções
        ├── types/
        │   └── entity-list.types.ts       # Tipos e interfaces
        ├── docs/
        │   └── entity-list.md             # Documentação
        └── index.ts                       # Barrel export
```

---

## Fluxo de Dados

```mermaid
flowchart LR
    Feature[Feature<br>ex: unit-management] -->|items, renderItem, callbacks| EntityList
    EntityList -->|onOffsetChange / onLimitChange| Feature

    subgraph EntityList [EntityList]
        direction TB
        Toolbar[EntityListToolbar] --> Grid[EntityListGrid]
        Grid --> Pagination[EntityListPagination]
        Loading[EntityListLoading] -.->|quando loading=true| Grid
        Empty[EntityListEmpty] -.->|quando items vazio| Grid
    end
```

### Fluxo detalhado

1. A **feature** realiza as queries (React Query) e obtém os dados do backend
2. A feature define a renderização de cada card via `renderItem` (função `(item: TItem) => ReactNode`)
3. A feature passa `items`, `total`, `renderItem` e callbacks de paginação para o `EntityList`
4. A feature utiliza `useEntityListSearch` para sincronizar `offset`/`limit` com a URL
5. O usuário interage com a paginação ou busca
6. O `EntityList` dispara os callbacks — a feature atualiza os search params via `useEntityListSearch`
7. A feature re-executa a query com os novos parâmetros e passa os novos dados

---

## Props

```ts
type EntityListProps<TItem> = {
  items: TItem[]
  total: number
  loading?: boolean
  renderItem: (item: TItem) => ReactNode
  filters?: ReactNode
  toolbar?: ReactNode
  gridClassName?: string
  emptyState?: ReactNode
  pagination?: EntityListPaginationProps
}

type EntityListPaginationProps = {
  limit: number
  offset: number
  onLimitChange: (limit: number) => void
  onOffsetChange: (offset: number) => void
  labels: EntityListPaginationLabels
  disabled?: boolean
}
```

### Tabela de props do `EntityList`

| Prop            | Tipo                         | Obrigatório | Descrição                                       |
| --------------- | ---------------------------- | ----------- | ----------------------------------------------- |
| `items`         | `TItem[]`                    | ✅          | Dados a serem exibidos                          |
| `total`         | `number`                     | ✅          | Total de registros no backend                   |
| `loading`       | `boolean`                    | ❌          | Estado de carregamento                          |
| `renderItem`    | `(item: TItem) => ReactNode` | ✅          | Função de renderização de cada card             |
| `filters`       | `ReactNode`                  | ❌          | Filtros renderizados por composição             |
| `toolbar`       | `ReactNode`                  | ❌          | Ações extras na toolbar                         |
| `gridClassName` | `string`                     | ❌          | Classes CSS para o grid (ex: `grid-cols-3`)     |
| `emptyState`    | `ReactNode`                  | ❌          | Estado vazio customizado                        |
| `pagination`    | `EntityListPaginationProps`  | ❌          | Configuração de paginação (omitir para ocultar) |

A chave de cada card é a posição dele. Uma tela que tira ou reordena itens no lugar passa `getItemKey` (por exemplo, `(user) => user.id`), para o estado de um card, como um menu aberto, não passar ao card que ocupou o lugar dele.

### Tabela de props do `EntityListPaginationProps`

| Prop             | Tipo                         | Obrigatório | Descrição                            |
| ---------------- | ---------------------------- | ----------- | ------------------------------------ |
| `limit`          | `number`                     | ✅          | Quantidade de itens por página       |
| `offset`         | `number`                     | ✅          | Offset atual (0, 10, 20...)          |
| `onLimitChange`  | `(limit: number) => void`    | ✅          | Callback ao alterar page size        |
| `onOffsetChange` | `(offset: number) => void`   | ✅          | Callback ao mudar de página (offset) |
| `labels`         | `EntityListPaginationLabels` | ✅          | Labels para i18n                     |
| `disabled`       | `boolean`                    | ❌          | Trava os botões e o seletor          |

### EntityListPaginationLabels

| Campo      | Descrição                  |
| ---------- | -------------------------- |
| `limit`    | Label do seletor de limite |
| `first`    | Label do botão "primeira"  |
| `previous` | Label do botão "anterior"  |
| `next`     | Label do botão "próxima"   |
| `last`     | Label do botão "última"    |

---

## Paginação

A paginação é **server-side** e **opcional**. Se a prop `pagination` não for fornecida, o componente não renderiza o controle de paginação.

### Modelo

Diferente do `GenericTable` (que usa `pageIndex`/`pageSize`), o `EntityList` trabalha com **`offset`/`limit`**, que é um modelo mais flexível e comum em APIs REST:

- `offset` — posição inicial dos registros (0, 10, 20...)
- `limit` — quantidade de registros por página

### Comportamento

- O controle de page size oferece as opções de `ENTITY_LIST_LIMIT_OPTIONS`: `[12, 24, 36, 48]`

> Os tamanhos são múltiplos de 12 porque 12 divide por 1, 2, 3, 4 e 6 — as
> contagens de coluna usadas em `gridClassName`. Assim a última linha do grid
> nunca vem pela metade. Um grid com outra contagem de colunas (5, 7…) volta a
> deixar sobra; ao escolher o `gridClassName`, fique nos divisores de 12.
>
> O maior é 48 porque as listagens do backend cortam o `limit` em 50. Com uma
> opção acima disso, a página chega menor que o pedido e a paginação pula
> registros. Página que guarda a página na URL monta o `validateSearch` com
> `entityListSearchSchema`, que devolve o `limit` às opções
> (`normalizeEntityListLimit`) e põe o `offset` no passo dele, e junta
> `stripListPageDefaults` para a URL não levar o padrão:
>
> ```ts
> validateSearch: entityListSearchSchema({ name: z.string().optional() }, PIPELINES_DEFAULT_LIMIT),
> search: { middlewares: [stripListPageDefaults(PIPELINES_DEFAULT_LIMIT)] },
> ```
>
> A `TablePagination` da `GenericTable` mantém `[10, 20, 30, 50]`: linha de
> tabela não tem sobra.

- A paginação é oculta quando `total === 0`
- Botões de primeira/anterior/próxima/última página

---

## Grid

O layout do grid é controlado pela prop `gridClassName`. Se não for fornecida, o componente usa o valor padrão:

```ts
'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
```

### Exemplo de customização

```tsx
<EntityList
  items={units}
  renderItem={(unit) => <UnitCard unit={unit} />}
  gridClassName="grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
/>
```

---

## Loading

Quando `loading={true}`, o componente exibe skeletons em formato de cards dentro de um grid com o mesmo `gridClassName` (para manter o layout consistente). O número de skeletons é controlado internamente (padrão: 12, o menor tamanho de página).

---

## Empty State

Quando `loading` é `false` e `items` está vazio, o componente renderiza o `emptyState` customizado dentro de um container estilizado (borda arredondada, fundo `card`). Se nenhum `emptyState` for fornecido, nada é exibido.

```tsx
<EntityList
  items={[]}
  total={0}
  emptyState={
    <div className="space-y-2">
      <p className="text-foreground text-base font-semibold">{t('empty.title')}</p>
      <p className="text-muted-foreground text-sm">{t('empty.description')}</p>
    </div>
  }
/>
```

---

## useEntityListSearch

Hook auxiliar para sincronizar a paginação com os **search params da URL** via TanStack Router. Elimina a necessidade de gerenciar estado local de offset/limit.

### Assinatura

```ts
function useEntityListSearch<TSearch extends SearchRecord>({
  path,
  search,
}: UseEntityListSearchOptions<TSearch>): {
  limit: number | undefined
  offset: number | undefined
  updateSearch: (next: Partial<TSearch>) => void
  updatePagination: (next: Partial<TSearch>) => void
  updateOffset: (offset: number) => void
  updateLimit: (limit: number) => void
}
```

### Parâmetros

| Parâmetro | Tipo      | Descrição                                         |
| --------- | --------- | ------------------------------------------------- |
| `path`    | `string`  | Caminho da rota (ex: `/management/units`)         |
| `search`  | `TSearch` | Objeto de search params (de `Route.useSearch()` ) |

### Retorno

| Método             | Descrição                                                |
| ------------------ | -------------------------------------------------------- |
| `limit`            | Valor atual de `limit` do search param                   |
| `offset`           | Valor atual de `offset` do search param                  |
| `updateSearch`     | Atualiza params da URL e reseta `offset` para 0          |
| `updatePagination` | Atualiza params da URL **sem** resetar `offset`          |
| `updateOffset`     | Atualiza apenas o `offset` na URL (mantém busca/filtros) |
| `updateLimit`      | Atualiza o `limit` e reseta `offset` para 0              |

### Comportamento

- Usa `useNavigate` do TanStack Router para navegação
- Reseta `offset` automaticamente ao alterar filtros/busca (`updateSearch`) ou `limit` (`updateLimit`)
- Mantém `offset` ao alterar apenas a página (`updateOffset`, `updatePagination`)
- Remove params vazios, `null` ou `undefined` da URL automaticamente (`cleanSearch`)

---

## Exemplo de Uso Completo

### Na feature (ex: `unit-management`)

```tsx
// Hooks
import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'

// Components
import { Button, EntityList, Input, useEntityListSearch } from '#/shared/components'
import { useDebouncedValue } from '#/shared/hooks/use-debounced-value'

// Feature
import { UnitCard } from '../components/unit-card'
import { UnitStatusFilter } from '../components/unit-status-filter'
import { useUnitsQuery } from '../hooks/use-units-query'
import { Route } from '#/routes/_authenticated/_layout/management/units'

const unitsPath = '/management/units'

export function UnitManagementPage() {
  const { t } = useTranslation('unitManagement')

  const search = Route.useSearch()
  const listSearch = useMemo(
    () => ({
      limit: search.limit,
      offset: search.offset,
      name: search.name,
      isActive: search.isActive,
    }),
    [search.isActive, search.limit, search.name, search.offset],
  )

  const { limit, offset, updateSearch, updateOffset, updateLimit } = useEntityListSearch({
    path: unitsPath,
    search: listSearch,
  })

  const [searchInput, setSearchInput] = useState(search.name ?? '')
  const debouncedSearch = useDebouncedValue(searchInput, 1000)

  useEffect(() => {
    const trimmed = debouncedSearch.trim()
    if ((search.name ?? '') === trimmed) return
    updateSearch({ name: trimmed.length ? trimmed : undefined })
  }, [debouncedSearch, search.name, updateSearch])

  const { data, isPending } = useUnitsQuery(listSearch)
  const items = data?.data ?? []
  const total = data?.count ?? 0

  return (
    <EntityList
      items={items}
      total={total}
      loading={isPending}
      renderItem={(unit) => <UnitCard unit={unit} />}
      filters={
        <>
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('search.placeholder')}
          />
          <UnitStatusFilter value={statusValue} onChange={handleStatusChange} />
        </>
      }
      toolbar={<Button onClick={handleOpenCreate}>{t('toolbar.create')}</Button>}
      gridClassName="grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
      emptyState={
        <div className="space-y-2">
          <p className="text-foreground text-base font-semibold">{t('empty.title')}</p>
          <p className="text-muted-foreground text-sm">{t('empty.description')}</p>
        </div>
      }
      pagination={{
        limit: limit ?? 10,
        offset: offset ?? 0,
        onLimitChange: updateLimit,
        onOffsetChange: updateOffset,
        labels: {
          limit: t('pagination.limit'),
          first: t('pagination.first'),
          previous: t('pagination.previous'),
          next: t('pagination.next'),
          last: t('pagination.last'),
        },
      }}
    />
  )
}
```

---

## Integração com Features

Toda lógica permanece na feature:

- **Queries** — React Query com parâmetros de paginação
- **Mutations** — create, update, delete com invalidação de cache
- **Search Params** — sincronização com URL via `useEntityListSearch`
- **Filtros** — estado, busca com debounce, onChange
- **Handlers** — submit de formulários, toggle, navegação
- **Transformações** — mappers de dados
- **Renderização** — cada feature define seus próprios cards via `renderItem`

O `EntityList` é apenas uma **camada visual reutilizável** sobre um grid de cards.

---

## Comparação: EntityList vs GenericTable

| Característica          | EntityList                       | GenericTable                      |
| ----------------------- | -------------------------------- | --------------------------------- |
| **Layout**              | Grid de cards                    | Tabela HTML (`<table>`)           |
| **Renderização**        | `renderItem` (render prop)       | `columns` (`ColumnDef[]`)         |
| **Paginação**           | `offset`/`limit`                 | `pageIndex`/`pageSize`            |
| **Callbacks paginação** | `onOffsetChange`/`onLimitChange` | `onPageChange`/`onPageSizeChange` |
| **Paginação opcional**  | Sim (omitir `pagination` prop)   | Não (sempre visível)              |
| **Ordenação**           | ❌ Não se aplica                 | ✅ Via `enableSorting`            |
| **Hook URL**            | `useEntityListSearch`            | `useGenericTableSearch`           |
| **Loading**             | Skeleton cards (grid)            | Skeleton rows (table)             |
| **Grid customizável**   | Sim (`gridClassName`)            | ❌ Layout fixo                    |
| **Quando usar**         | Dados visuais, cards, galerias   | Dados tabulares, muitas colunas   |
