// i18n
import { useTranslation } from 'react-i18next'

// Hooks
import { useDurationText } from '../hooks/use-duration-text'

// Types
import type { MockExamFactsProps } from '../types/mock-exams-components.types'

/** Os números do simulado: questões, duração e alternativas (regras de Simulados, §2.2). */
export function MockExamFacts({
  questionCount,
  durationMinutes,
  alternatives,
}: MockExamFactsProps) {
  const { t } = useTranslation('mockExams')
  const durationText = useDurationText()
  return (
    <p className="text-muted-foreground text-sm">
      {[
        t('facts.questions', { count: questionCount }),
        durationText(durationMinutes * 60_000),
        t('facts.alternatives', { count: alternatives }),
      ].join(' · ')}
    </p>
  )
}
