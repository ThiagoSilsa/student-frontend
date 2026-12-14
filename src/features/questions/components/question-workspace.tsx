// Components
import { RichText } from '#/shared/components/rich-text'
import { Card, CardContent } from '#/shared/components/ui/card'
import { QuestionAlternatives } from './question-alternatives'
import { QuestionAnswerBar } from './question-answer-bar'
import { QuestionHeader } from './question-header'
import { QuestionReportDialog } from './question-report-dialog'
import { QuestionReportNotice } from './question-report-notice'
import { QuestionShortcutsHint } from './question-shortcuts-hint'
import { QuestionTabs } from './question-tabs'
import { SaveToNotebookDialog } from './save-to-notebook-dialog'

// Types
import type { QuestionSolveState } from '../lib/question-solver.lib'
import type { QuestionTab } from '../types/questions-components.types'
import type { QuestionListScope, QuestionToSolve } from '../types/questions.types'

/** Props da questão aberta. */
type QuestionWorkspaceProps = {
  question: QuestionToSolve
  state: QuestionSolveState
  /** O recorte aberto: o curso com os filtros, ou o caderno. */
  scope: QuestionListScope | null
  isSending: boolean
  hasNext: boolean
  tab: QuestionTab
  onTabChange: (tab: QuestionTab) => void
  onSelect: (index: number) => void
  onCut: (index: number) => void
  onAnswer: () => void
  onNext: () => void
}

/**
 * A questão aberta (regras de Questões, §4 a §9): o cabeçalho com o "Salvar
 * no caderno" (§4.9) e a denúncia, o enunciado, as alternativas, o responder e, embaixo, as abas.
 */
export function QuestionWorkspace({
  question,
  state,
  scope,
  isSending,
  hasNext,
  tab,
  onTabChange,
  onSelect,
  onCut,
  onAnswer,
  onNext,
}: QuestionWorkspaceProps) {
  return (
    <div className="flex flex-col gap-4">
      <Card className="gap-5 py-5">
        <CardContent className="flex flex-col gap-5 px-5">
          <QuestionHeader
            question={question}
            action={
              <div className="flex flex-wrap items-center gap-1">
                <SaveToNotebookDialog key={`save-${question.id}`} questionId={question.id} />
                {/* A chave zera o rascunho da denúncia ao trocar de questão. */}
                <QuestionReportDialog key={question.id} question={question} scope={scope} />
              </div>
            }
          />
          {question.myReport && <QuestionReportNotice report={question.myReport} />}
          <RichText text={question.statement} className="text-[0.95rem] leading-relaxed" />
          <QuestionAlternatives
            question={question}
            state={state}
            disabled={isSending}
            onSelect={onSelect}
            onCut={onCut}
          />
          <QuestionAnswerBar
            state={state}
            isSending={isSending}
            hasNext={hasNext}
            onAnswer={onAnswer}
            onNext={onNext}
          />
        </CardContent>
      </Card>
      <QuestionShortcutsHint />
      <Card className="py-3">
        <CardContent className="px-5">
          <QuestionTabs question={question} state={state} tab={tab} onTabChange={onTabChange} />
        </CardContent>
      </Card>
    </div>
  )
}
