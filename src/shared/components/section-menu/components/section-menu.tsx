// React
import { useRef, useState } from 'react'

// Icons
import { Search, X } from 'lucide-react'

// Components
import { SectionMenuIcon } from './section-menu-icon'
import { SectionMenuStatusDot } from './section-menu-status-dot'

// Constants
import {
  SECTION_MENU_GROUP_TITLE_CLASS,
  SECTION_MENU_ITEM_CLASS,
} from '../constants/section-menu.constants'

// Lib
import { filterSectionMenu, sectionMenuItemName } from '../lib/section-menu.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type {
  SectionMenuAction,
  SectionMenuItem,
  SectionMenuProps,
} from '../types/section-menu.types'

// Shared components
import { Input } from '#/shared/components/ui/input'

/**
 * Menu vertical à esquerda do conteúdo: a busca no topo e os grupos, com o
 * título em caixa alta e sem ícone. O item ativo tem o mesmo destaque do
 * `Toggle`.
 *
 * Só a lista de itens rola: se o menu ganha uma altura máxima (o layout o deixa
 * fixo na tela), a busca continua à vista.
 *
 * A busca só recorta o menu: não troca o item aberto. Escolher o item que já
 * está aberto não chama `onSelect`, para a tela não empilhar outra entrada no
 * histórico. Com `searchable={false}`, o menu sai sem a busca.
 *
 * A `action` entra num grupo próprio no fim da lista, depois das seções, e
 * rola com ela. A busca recorta só as seções: o grupo da ação continua.
 */
export function SectionMenu<TItem extends SectionMenuItem>(
  props: SectionMenuProps<TItem> & { action?: SectionMenuAction },
) {
  const { groups, activeKey, onSelect, labels, className, action } = props
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const visibleGroups = filterSectionMenu(groups, query)

  return (
    <nav
      aria-label={labels.navigation}
      className={cn('flex w-56 shrink-0 flex-col gap-7', className)}
    >
      {props.searchable !== false && (
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            type="search"
            aria-label={props.labels.search}
            placeholder={props.labels.search}
            // O X nativo do campo de busca sai: o botão abaixo faz o mesmo, igual
            // em todo navegador.
            className="pr-9 pl-9 [&::-webkit-search-cancel-button]:appearance-none"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            ref={searchRef}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                searchRef.current?.focus()
              }}
              title={props.labels.clear}
              aria-label={props.labels.clear}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* A margem negativa com o mesmo recuo dá espaço ao anel de foco, que a
          rolagem cortaria nas bordas. */}
      <div className="-m-1 flex min-h-0 flex-col gap-7 overflow-y-auto p-1">
        {/* Sem busca, a consulta fica vazia e o menu nunca sai vazio. */}
        {props.searchable !== false && visibleGroups.length === 0 && (
          <p className="text-muted-foreground text-sm">{props.labels.empty}</p>
        )}

        {visibleGroups.map((group) => (
          <div key={group.key} className="flex flex-col gap-0.5">
            <p className={SECTION_MENU_GROUP_TITLE_CLASS}>{group.label}</p>
            {group.items.map((item) => {
              const isActive = item.key === activeKey
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  // Sem isto, o leitor de tela lê o rótulo colado na contagem.
                  aria-label={sectionMenuItemName(item)}
                  onClick={() => {
                    if (!isActive) onSelect(item)
                  }}
                  className={cn(
                    SECTION_MENU_ITEM_CLASS,
                    isActive && 'bg-accent text-accent-foreground hover:bg-accent font-medium',
                  )}
                >
                  <SectionMenuIcon
                    item={item}
                    className={isActive ? undefined : 'text-muted-foreground'}
                  />
                  {/* O que não cabe termina em reticências, e o title traz o rótulo inteiro. */}
                  <span className="min-w-0 flex-1 truncate" title={item.label}>
                    {item.label}
                  </span>
                  {item.status && <SectionMenuStatusDot status={item.status} />}
                  {item.count !== undefined && (
                    <span
                      className={cn(
                        'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-semibold',
                        item.countTone === 'warning'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-accent text-accent-foreground',
                      )}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}

        {action && (
          <div className="flex flex-col gap-0.5">
            <p className={SECTION_MENU_GROUP_TITLE_CLASS}>{action.groupLabel}</p>
            <button
              type="button"
              aria-haspopup={action.opensDialog ? 'dialog' : undefined}
              aria-label={action.accessibleLabel}
              title={action.accessibleLabel}
              onClick={action.onClick}
              className={SECTION_MENU_ITEM_CLASS}
            >
              <action.icon aria-hidden className="text-muted-foreground size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate" title={action.label}>
                {action.label}
              </span>
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
