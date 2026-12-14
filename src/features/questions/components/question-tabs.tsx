// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Lock } from 'lucide-react'

// Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/shared/components/ui/tabs'
import { QuestionCommentsPanel } from './question-comments-panel'
import { QuestionHistoryPanel } from './question-history-panel'
import { QuestionSolutionPanel } from './question-solution-panel'
import { QuestionStatisticsPanel } from './question-statistics-panel'

// Constants
import { QUESTION_TABS } from '../constants/questions.constants'

// Types
import type { QuestionTab, QuestionTabsProps } from '../types/questions-components.types'

/** As abas que só abrem depois da resposta (regras de Questões, §5.3). */
const LOCKED_UNTIL_ANSWERED: ReadonlySet<QuestionTab> = new Set(['solution', 'statistics'])

/** Se o valor é uma das abas. */
function isQuestionTab(value: string): value is QuestionTab {
  return (QUESTION_TABS as readonly string[]).includes(value)
}

/**
 * As abas da questão (regras de Questões, §5 a §8): Gabarito, Comentários,
 * Estatística e Histórico. Gabarito e Estatística mostram um cadeado até o
 * aluno responder.
 */
export function QuestionTabs({ question, state, tab, onTabChange }: QuestionTabsProps) {
  const { t } = useTranslation('questions')
  const locked = state.answered === null

  return (
    <Tabs value={tab} onValueChange={(value) => isQuestionTab(value) && onTabChange(value)}>
      <TabsList
        variant="line"
        aria-label={t('tabs.label')}
        className="w-full justify-start border-b"
      >
        {QUESTION_TABS.map((item) => (
          <TabsTrigger key={item} value={item} className="flex-none px-3">
            {locked && LOCKED_UNTIL_ANSWERED.has(item) && (
              <Lock aria-hidden="true" className="size-3.5" />
            )}
            {t(`tabs.${item}`)}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="solution">
        <QuestionSolutionPanel state={state} />
      </TabsContent>
      <TabsContent value="comments">
        <QuestionCommentsPanel questionId={question.id} />
      </TabsContent>
      <TabsContent value="statistics">
        <QuestionStatisticsPanel question={question} state={state} />
      </TabsContent>
      <TabsContent value="history">
        <QuestionHistoryPanel questionId={question.id} />
      </TabsContent>
    </Tabs>
  )
}
