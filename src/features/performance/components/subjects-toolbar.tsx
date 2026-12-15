// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Users } from 'lucide-react'

// Components
import { PeriodFilter } from '#/shared/components/period-filter'

// Lib
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'

// Constants
import { SUBJECT_PERIODS } from '../constants/performance.constants'

// Types
import type { SubjectsToolbarProps } from '../types/performance-components.types'

/**
 * O período da aba e o intervalo em uso (regras de Desempenho, §4.6), e a
 * turma da coluna de posição (§4.9), que é a única parte que depende do curso.
 */
export function SubjectsToolbar({
  period,
  customPeriod,
  onPeriodChange,
  onCustomPeriodChange,
  range,
  classInfo,
}: SubjectsToolbarProps) {
  // O personalizado já escreve os dias no botão; a frase só aparece quando diz algo novo.
  const showRange = range !== null && !(period === 'custom' && range.period === 'custom')
  const { t, i18n } = useTranslation('performance')
  const locale = languageTag(i18n.language)
  const from = range ? formatDayMonthYear(range.from, locale) : null
  const to = range ? formatDayMonthYear(range.to, locale) : null

  return (
    <div className="flex flex-col gap-2">
      <div
        role="group"
        aria-label={t('subjects.period')}
        className="flex flex-wrap items-center gap-2"
      >
        <PeriodFilter
          options={SUBJECT_PERIODS}
          value={period}
          onChange={onPeriodChange}
          customPeriod={customPeriod}
          onCustomPeriodChange={onCustomPeriodChange}
          selectPosition="popper"
        />
        {showRange && from && to && (
          <span className="text-muted-foreground text-sm" aria-live="polite">
            {from === to
              ? t('subjects.range-day', { date: from })
              : t('subjects.range', { from, to })}
          </span>
        )}
      </div>
      {classInfo && (
        <p className="text-muted-foreground flex items-start gap-1.5 text-xs">
          <Users aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>
            <span className="text-foreground font-medium">
              {t('subjects.class', { course: classInfo.course, count: classInfo.size })}
            </span>
            {'. '}
            {t('subjects.class-hint')}
          </span>
        </p>
      )}
    </div>
  )
}
