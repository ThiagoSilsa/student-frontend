// Components
import { EntityListEmpty } from './entity-list-empty'
import { EntityListGrid } from './entity-list-grid'
import { EntityListLoading } from './entity-list-loading'
import { EntityListPagination } from './entity-list-pagination'
import { EntityListToolbar } from './entity-list-toolbar'

// lib
import { cn } from '#/shared/lib/utils'

// Hooks
import { useComfortableLoading } from '#/shared/hooks/use-comfortable-loading'

// Types
import type { EntityListProps } from '../types/entity-list.types'

export function EntityList<TItem>({
  items,
  total,
  loading: rawLoading = false,
  renderItem,
  getItemKey,
  filters,
  toolbar,
  gridClassName,
  contentClassName,
  loadingItemClassName,
  paginationClassName,
  emptyState,
  pagination,
}: EntityListProps<TItem>) {
  /*
    Piso de visibilidade aqui dentro, e não em cada chamador: são nove telas
    usando esta listagem, e o esqueleto é desenhado por ela. Vale também para o
    estado vazio — trocar esqueleto por "nenhum resultado" em 40 ms é o mesmo
    piscar, com o agravante de a mensagem chegar depois de dois solavancos.
  */
  const loading = useComfortableLoading(rawLoading)

  return (
    <section className="flex h-full flex-col">
      <EntityListToolbar filters={filters} toolbar={toolbar} />

      {/* `cn` e não concatenação: o `tailwind-merge` deixa o chamador anular o
          `py-6` passando outro `py-*`, em vez de as duas classes brigarem.
          O contêiner nomeado deixa a grade contar a própria largura
          (`@3xl/entity-list:…`), e não a da janela: ao lado de um menu de
          seções, a janela larga não quer dizer espaço para quatro cartões. */}
      <div className={cn('@container/entity-list flex-1 py-6', contentClassName)}>
        {loading ? (
          <EntityListLoading gridClassName={gridClassName} itemClassName={loadingItemClassName} />
        ) : items.length === 0 ? (
          <EntityListEmpty>{emptyState}</EntityListEmpty>
        ) : (
          <EntityListGrid className={gridClassName}>
            {items.map((item, index) => (
              <div key={getItemKey ? getItemKey(item, index) : index}>{renderItem(item)}</div>
            ))}
          </EntityListGrid>
        )}
      </div>

      {pagination ? (
        <div className={cn('mt-auto pt-6', paginationClassName)}>
          <EntityListPagination {...pagination} total={total} />
        </div>
      ) : null}
    </section>
  )
}
