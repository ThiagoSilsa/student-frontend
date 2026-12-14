// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'

// Lib
import { paginationWindow } from '#/shared/lib/pagination-window.lib'

// Components
import { Button } from '#/shared/components/ui/button'
import { Pagination, PaginationContent, PaginationItem } from '#/shared/components/ui/pagination'

interface CoursePaginationProps {
  /** A página atual, contada a partir de 1. */
  page: number
  /** Quantas páginas a busca tem. */
  totalPages: number
  /** Trava os botões enquanto a escolha é gravada. */
  disabled?: boolean
  /** Vai para outra página. */
  onPageChange: (page: number) => void
}

/**
 * O rodapé da busca de cursos (regras de cursos e recorte, §5.9): anterior,
 * as páginas perto da atual, a primeira e a última, e próxima. Some quando a
 * busca cabe numa página.
 */
export function CoursePagination({
  page,
  totalPages,
  disabled = false,
  onPageChange,
}: CoursePaginationProps) {
  const { t } = useTranslation('courses')
  const items = paginationWindow(page, totalPages)
  if (items.length === 0) return null

  return (
    <Pagination aria-label={t('pagination.label')}>
      <PaginationContent className="flex-wrap justify-center">
        <PaginationItem>
          <Button
            variant="ghost"
            className="gap-1 px-2.5"
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label={t('pagination.previous-label')}
          >
            <ChevronLeft aria-hidden="true" />
            <span className="hidden sm:block">{t('pagination.previous')}</span>
          </Button>
        </PaginationItem>
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <PaginationItem key={`ellipsis-${index}`} aria-hidden="true">
              <span className="flex size-9 items-center justify-center">
                <MoreHorizontal className="size-4" />
              </span>
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <Button
                variant={item === page ? 'outline' : 'ghost'}
                size="icon"
                disabled={disabled}
                aria-current={item === page ? 'page' : undefined}
                aria-label={t('pagination.page', { page: item })}
                onClick={() => onPageChange(item)}
              >
                {item}
              </Button>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <Button
            variant="ghost"
            className="gap-1 px-2.5"
            disabled={disabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label={t('pagination.next-label')}
          >
            <span className="hidden sm:block">{t('pagination.next')}</span>
            <ChevronRight aria-hidden="true" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
