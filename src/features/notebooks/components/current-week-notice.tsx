// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { CalendarClock } from 'lucide-react'

// Lib
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { weekEndOf } from '#/shared/lib/weekly-error-notebook.lib'

// Types
import type { CurrentWeekNoticeProps } from '../types/notebooks-components.types'

/**
 * Os erros da semana em andamento, que formam o caderno do próximo
 * fechamento (regras de Cadernos, §5.6).
 */
export function CurrentWeekNotice({ weekStart, wrongQuestions }: CurrentWeekNoticeProps) {
  const { t, i18n } = useTranslation('notebooks')
  return (
    <p className="bg-muted/50 text-muted-foreground flex items-start gap-2 rounded-lg border px-4 py-3 text-sm">
      <CalendarClock aria-hidden="true" className="text-primary mt-0.5 size-4 shrink-0" />
      <span>
        {t(wrongQuestions > 0 ? 'current-week.errors' : 'current-week.none', {
          count: wrongQuestions,
          to: formatCivilDayMonth(weekEndOf(weekStart), i18n.language),
        })}
      </span>
    </p>
  )
}
