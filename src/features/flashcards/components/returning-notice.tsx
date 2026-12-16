// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Clock } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'
import { formatReturnTime } from '#/shared/lib/flashcard-return.lib'

// Types
import type { ReturningNoticeProps } from '../types/flashcards-components.types'

/**
 * Quantos cards voltam em minutos e a hora do próximo (regras de Flashcards,
 * §4.7 e §5.9). Sem card voltando, não aparece.
 */
export function ReturningNotice({ count, nextAt, className }: ReturningNoticeProps) {
  const { t, i18n } = useTranslation('flashcards')
  if (count === 0 || nextAt === null) return null

  return (
    <p className={cn('text-muted-foreground flex items-center gap-1.5 text-sm', className)}>
      <Clock aria-hidden="true" className="size-4 shrink-0" />
      {t('returning', { count, time: formatReturnTime(nextAt, i18n.language) })}
    </p>
  )
}
