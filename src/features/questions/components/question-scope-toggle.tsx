// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Toggle } from '#/shared/components/toggle'

// Constants
import { QUESTION_SCOPES } from '../constants/questions.constants'

// Types
import type { QuestionScopeToggleProps } from '../types/questions-components.types'

/**
 * A chave "Meu curso / Todas as questões" (regras de Questões, §2.4 e
 * §3.16): uma escolha só entre as duas, com o `Tab` e as setas, no grupo de
 * botões do produto. Em "Todas", uma linha diz que entram também as questões
 * fora do edital do curso. Só aparece com curso: a página não a monta sem.
 */
export function QuestionScopeToggle({ scope, courseName, onChange }: QuestionScopeToggleProps) {
  const { t } = useTranslation('questions')

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Toggle
        ariaLabel={t('scope.label')}
        items={QUESTION_SCOPES.map((id) => ({ id, label: t(`scope.${id}`) }))}
        value={scope}
        onChange={onChange}
      />
      {scope === 'all' && (
        <p className="text-muted-foreground text-sm">
          {courseName ? t('scope.all-hint', { course: courseName }) : t('scope.all-hint-plain')}
        </p>
      )}
    </div>
  )
}
