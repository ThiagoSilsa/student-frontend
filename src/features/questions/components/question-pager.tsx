// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { paginationWindow } from '#/shared/lib/pagination-window.lib'

// Types
import type { QuestionPagerProps } from '../types/questions-components.types'

/**
 * A navegação entre as questões do recorte (regras de Questões, §4.1 e §4.7):
 * a posição, anterior e próxima, e a janela de posições. São botões, e não
 * links: a posição troca pelo endereço, sem recarregar.
 */
export function QuestionPager({ position, total, onGo }: QuestionPagerProps) {
  const { t } = useTranslation('questions')
  const items = paginationWindow(position, total)

  return (
    <nav
      aria-label={t('pager.label')}
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <p className="text-sm font-medium tabular-nums" aria-live="polite">
        {t('pager.position', { position, total })}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={position <= 1}
          onClick={() => onGo(position - 1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          {t('pager.previous')}
        </Button>
        <ul className="hidden items-center gap-1 sm:flex">
          {items.map((item, index) =>
            item === 'ellipsis' ? (
              <li
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="text-muted-foreground px-1"
              >
                …
              </li>
            ) : (
              <li key={item}>
                <Button
                  type="button"
                  size="sm"
                  variant={item === position ? 'default' : 'ghost'}
                  className="min-w-8 tabular-nums"
                  aria-current={item === position ? 'true' : undefined}
                  aria-label={
                    item === position
                      ? t('pager.current', { position: item })
                      : t('pager.go-to', { position: item })
                  }
                  onClick={() => onGo(item)}
                >
                  {item}
                </Button>
              </li>
            ),
          )}
        </ul>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={position >= total}
          onClick={() => onGo(position + 1)}
        >
          {t('pager.next')}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  )
}
