// React
import { useId } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Card, CardContent } from '#/shared/components/ui/card'
import { Separator } from '#/shared/components/ui/separator'
import { QuestionAlternatives } from './question-alternatives'
import { QuestionAnswerBar } from './question-answer-bar'
import { QuestionHeader } from './question-header'
import { QuestionReportDialog } from './question-report-dialog'
import { QuestionReportNotice } from './question-report-notice'
import { QuestionTabs } from './question-tabs'
import { SaveToNotebookDialog } from './save-to-notebook-dialog'

// Lib
import { questionCardDomId } from '../lib/question-dom.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { QuestionCardProps } from '../types/questions-components.types'

/**
 * Uma questão da página (regras de Questões, §4.10): o número no recorte, o
 * cabeçalho com o "Salvar no caderno" (§4.9) e a denúncia, o enunciado, as
 * alternativas, o responder e as abas, tudo no cartão. Clicar, tocar ou pôr o
 * foco no cartão o torna a questão ativa, a dos atalhos (§4.11).
 */
export function QuestionCard({
  question,
  state,
  position,
  total,
  active,
  scope,
  isSending,
  tab,
  onActivate,
  onTabChange,
  onSelect,
  onCut,
  onAnswer,
}: QuestionCardProps) {
  const { t } = useTranslation('questions')
  const labelId = useId()

  return (
    <article
      id={questionCardDomId(question.id)}
      tabIndex={-1}
      aria-labelledby={labelId}
      aria-current={active ? 'true' : undefined}
      data-active={active || undefined}
      className="scroll-mt-24 rounded-xl outline-none"
      onPointerDown={onActivate}
      onFocusCapture={onActivate}
    >
      <Card
        className={cn(
          'gap-5 py-5 transition-shadow',
          active && 'border-primary/60 ring-primary/30 ring-2',
        )}
      >
        <CardContent className="flex flex-col gap-5 px-5">
          <p id={labelId} className="text-muted-foreground text-xs font-medium tabular-nums">
            {t('card.position', { position, total })}
            {active && <span className="sr-only"> · {t('card.active')}</span>}
          </p>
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
          <QuestionAnswerBar state={state} isSending={isSending} onAnswer={onAnswer} />
          <Separator />
          <QuestionTabs question={question} state={state} tab={tab} onTabChange={onTabChange} />
        </CardContent>
      </Card>
    </article>
  )
}
