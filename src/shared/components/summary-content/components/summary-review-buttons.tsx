// i18n
import { useTranslation } from 'react-i18next'

// Components
import { SummaryDialog } from './summary-dialog'

// Types
import type { SummaryReviewButtonsProps } from '../types/summary-content.types'

/**
 * Os botões "Revisar o assunto no resumo" da correção (regras de Questões,
 * §5.4): um por resumo da questão, na ordem da correção (os do assunto
 * principal primeiro). Com mais de um, cada botão leva o título do resumo.
 * Sem resumo, sem botão.
 */
export function SummaryReviewButtons({ summaries }: SummaryReviewButtonsProps) {
  const { t } = useTranslation('summaryContent')
  if (summaries.length === 0) return null

  const many = summaries.length > 1

  return (
    <section aria-label={t('review.label')} className="flex flex-wrap gap-2">
      {summaries.map((summary) => (
        <SummaryDialog
          key={summary.id}
          summary={summary}
          label={many ? t('review.many', { title: summary.title }) : t('review.one')}
        />
      ))}
    </section>
  )
}
