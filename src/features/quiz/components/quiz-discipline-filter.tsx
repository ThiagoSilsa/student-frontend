// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Toggle } from '#/shared/components/toggle'

// Types
import type { QuizDisciplineFilterProps } from '../types/quiz-components.types'

/**
 * O seletor de disciplina da lista de quizzes (regras de Quiz, §2.4): "Todos"
 * e cada disciplina com quiz no curso, com o número de quizzes, como o
 * seletor de matéria do simulador antigo.
 */
export function QuizDisciplineFilter({ options, selected, onChange }: QuizDisciplineFilterProps) {
  const { t } = useTranslation('quiz')

  return (
    <Toggle
      ariaLabel={t('filter.label')}
      className="h-auto max-w-full flex-wrap justify-start"
      items={options.map((option) => ({
        id: option.id,
        label: t('filter.option', { name: option.name ?? t('filter.all'), count: option.count }),
      }))}
      value={selected}
      onChange={onChange}
    />
  )
}
