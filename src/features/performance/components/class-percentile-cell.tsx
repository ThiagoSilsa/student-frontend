// i18n
import { useTranslation } from 'react-i18next'

// Constants
import { ACCURACY_BANDS } from '../constants/performance.constants'

// Types
import type { ClassPercentileCellProps } from '../types/performance-components.types'

/**
 * A posição na turma de uma linha (regras de Desempenho, §4.9): "Melhor que
 * 72%", ou o traço com o motivo, ao passar o mouse e para o leitor de tela.
 */
export function ClassPercentileCell({ row }: ClassPercentileCellProps) {
  const { t } = useTranslation('performance')

  if (row.percentile === null) {
    const reason =
      row.answered < ACCURACY_BANDS.minAnswers
        ? t('subjects.class-none-few')
        : t('subjects.class-none-classmates')
    return (
      <span title={reason} className="text-muted-foreground">
        <span aria-hidden="true">{t('dash')}</span>
        <span className="sr-only">{reason}</span>
      </span>
    )
  }
  return (
    <span title={t('subjects.class-value-label', { value: row.percentile })}>
      <span aria-hidden="true">{t('subjects.class-value', { value: row.percentile })}</span>
      <span className="sr-only">{t('subjects.class-value-label', { value: row.percentile })}</span>
    </span>
  )
}
