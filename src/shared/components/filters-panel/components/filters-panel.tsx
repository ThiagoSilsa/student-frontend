// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { FunnelX, SlidersHorizontal } from 'lucide-react'

// Shared components
import { Button } from '#/shared/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '#/shared/components/ui/popover'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { FiltersPanelProps } from '../types/filters-panel.types'

/**
 * O botão "Filtros" e o painel que ele abre, com **todos** os filtros da tela.
 *
 * **Por que um painel.** A barra com um seletor por filtro crescia a cada filtro
 * novo: o Pipelines chegou a três fileiras de controles do mesmo peso, quase
 * todos dizendo "todos", que é o estado em que o filtro não faz nada. Aqui os
 * filtros moram num lugar só, com rótulo, e a barra fica numa fileira.
 *
 * **Por que suspenso, e não uma gaveta lateral.** O painel sai do botão e não
 * escurece a tela: quem filtra continua vendo o quadro ou a tabela mudar a cada
 * escolha, porque os filtros aplicam na hora.
 *
 * **O que não pode sumir junto.** Filtro escondido é filtro esquecido. Por isso o
 * botão carrega o número de filtros em uso, e a tela mostra cada um como ficha
 * logo abaixo da barra (`FilterChips`).
 *
 * O painel não sabe quais filtros carrega: recebe os grupos prontos, porque cada
 * tela tem os seus.
 */
export function FiltersPanel({
  activeCount,
  summary,
  onClear,
  columns = 2,
  wide = false,
  open,
  onOpenChange,
  children,
}: FiltersPanelProps) {
  const { t } = useTranslation('filtersPanel')
  const active = activeCount > 0

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={active ? t('trigger-label', { count: activeCount }) : t('trigger')}
          className={cn(
            'h-9 gap-2',
            active && 'border-primary/40 bg-primary/10 hover:bg-primary/15 dark:bg-primary/15',
          )}
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          {t('trigger')}
          {active && (
            <span className="bg-primary text-primary-foreground flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums">
              {activeCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      {/* A largura acompanha o espaço da janela: no celular, as duas colunas
          viram uma e o painel ocupa a largura da tela. */}
      <PopoverContent
        align="start"
        sideOffset={6}
        collisionPadding={16}
        className={cn(
          'flex max-h-(--radix-popover-content-available-height) flex-col gap-4 overflow-y-auto p-4',
          columns === 1
            ? 'w-[min(20rem,calc(100vw-2rem))]'
            : wide
              ? 'w-[min(42rem,calc(100vw-2rem))]'
              : 'w-[min(38rem,calc(100vw-2rem))]',
        )}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="text-foreground text-sm font-semibold">{t('title')}</p>
          {summary && <p className="text-muted-foreground text-xs">{summary}</p>}
        </div>

        <div className={cn('grid gap-5', columns === 2 && 'sm:grid-cols-2')}>{children}</div>

        {active && (
          <div className="-mx-4 -mb-1 flex justify-end border-t px-4 pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="text-muted-foreground gap-1.5"
            >
              <FunnelX aria-hidden className="size-3.5" />
              {t('clear-all')}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
