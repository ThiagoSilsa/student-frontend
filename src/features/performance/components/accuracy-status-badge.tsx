// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CircleCheck, CircleDashed, CircleMinus, TriangleAlert } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { AccuracyStatus } from '../types/performance.types'

/** O ícone e o tom de cada situação: nunca só a cor (regras de Desempenho, §4.3). */
const STATUS_STYLE: Record<AccuracyStatus, { icon: typeof CircleCheck; className: string }> = {
  few: { icon: CircleDashed, className: 'text-muted-foreground' },
  good: { icon: CircleCheck, className: 'text-emerald-700 dark:text-emerald-400' },
  fair: { icon: CircleMinus, className: 'text-amber-700 dark:text-amber-400' },
  attention: { icon: TriangleAlert, className: 'text-rose-700 dark:text-rose-400' },
}

/** A situação de uma linha, com ícone e texto (§4.3). */
export function AccuracyStatusBadge({ status }: { status: AccuracyStatus }) {
  const { t } = useTranslation('performance')
  const { icon: Icon, className } = STATUS_STYLE[status]
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium', className)}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {t(`status.${status}`)}
    </span>
  )
}
