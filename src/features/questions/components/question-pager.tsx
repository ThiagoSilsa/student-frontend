// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Components
import { SelectFilter } from '#/shared/components/select-filter'
import { Button } from '#/shared/components/ui/button'

// Lib
import { paginationWindow } from '#/shared/lib/pagination-window.lib'

// Constants
import { QUESTION_PAGE_SIZES } from '../constants/questions.constants'

// Types
import type { QuestionPagerProps } from '../types/questions-components.types'

/**
 * A navegação entre as páginas de questões (regras de Questões, §4.12): a
 * página e as questões dela, anterior e próxima, a janela de páginas e o
 * tamanho da página (§3.8). São botões, e não links: a página troca pelo
 * endereço, sem recarregar.
 */
export function QuestionPager({
  page,
  pageCount,
  pageSize,
  total,
  range,
  onGo,
  onPageSizeChange,
}: QuestionPagerProps) {
  const { t } = useTranslation('questions')
  const items = paginationWindow(page, pageCount)

  return (
    <nav
      aria-label={t('pager.label')}
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p
          className="text-sm font-medium tabular-nums"
          aria-live={onPageSizeChange ? 'polite' : undefined}
        >
          {t('pager.position', {
            page,
            pages: pageCount,
            first: range.first,
            last: range.last,
            total,
          })}
        </p>
        {onPageSizeChange && (
          <SelectFilter
            className="h-8 w-40"
            value={String(pageSize)}
            onValueChange={(value) => value && onPageSizeChange(Number(value))}
            options={QUESTION_PAGE_SIZES.map((size) => ({
              id: String(size),
              name: t('pager.page-size-option', { count: size }),
            }))}
            hideAllOption
            lockSingleOption={false}
            ariaLabel={t('pager.page-size')}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onGo(page - 1)}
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
                  variant={item === page ? 'default' : 'ghost'}
                  className="min-w-8 tabular-nums"
                  aria-current={item === page ? 'page' : undefined}
                  aria-label={
                    item === page
                      ? t('pager.current', { page: item })
                      : t('pager.go-to', { page: item })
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
          disabled={page >= pageCount}
          onClick={() => onGo(page + 1)}
        >
          {t('pager.next')}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  )
}
