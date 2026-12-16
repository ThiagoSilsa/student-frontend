// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

// Components
import {
  AlternativeList,
  ALTERNATIVE_LETTERS,
  QuestionCorrection,
} from '#/shared/components/question-view'
import { RichText } from '#/shared/components/rich-text'
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent } from '#/shared/components/ui/card'

// Lib
import { reviewAppearance, reviewStatus } from '../lib/mock-exam-result.lib'

// Types
import type { ReviewPanelProps } from '../types/mock-exams-components.types'

const NO_CUT: readonly number[] = []

/**
 * A revisão de uma questão (regras de Simulados, §7.2): o enunciado, a certa e
 * a marcada, a resposta do aluno (ou em branco) e a correção.
 */
export function ReviewPanel({ attempt, position, onGo }: ReviewPanelProps) {
  const { t } = useTranslation('mockExams')
  const question = attempt.questions[position - 1]
  if (!question?.correction) return null
  const status = reviewStatus(question)
  const total = attempt.questions.length

  return (
    <Card className="gap-5 py-5" id="mock-exam-review">
      <CardContent className="flex flex-col gap-5 px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('review.position', { position, total })}</p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={position <= 1}
              onClick={() => onGo(position - 1)}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              {t('exam.previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={position >= total}
              onClick={() => onGo(position + 1)}
            >
              {t('exam.next')}
              <ChevronRight aria-hidden="true" className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('review.close')}
              onClick={() => onGo(null)}
            >
              <X aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h2 className="font-mono text-sm font-semibold">
              {t('exam.code', { code: question.code })}
            </h2>
            <p className="text-muted-foreground text-sm">{question.sectionName}</p>
          </div>
          <Badge
            variant={
              status === 'correct' ? 'success' : status === 'wrong' ? 'destructive' : 'secondary'
            }
          >
            {question.choiceIndex === null
              ? t('review.blank')
              : t(`review.${status}`, { letter: ALTERNATIVE_LETTERS[question.choiceIndex] })}
          </Badge>
        </header>
        <RichText text={question.statement} className="text-[0.95rem] leading-relaxed" />
        <AlternativeList
          alternatives={question.alternatives}
          appearanceOf={(index) => reviewAppearance(index, question)}
          cut={NO_CUT}
          locked
          onSelect={() => undefined}
          onCut={() => undefined}
        />
        <p className="text-sm font-medium">
          {t('review.answer-key', {
            letter: ALTERNATIVE_LETTERS[question.correction.correctIndex],
          })}
        </p>
        <QuestionCorrection
          article={question.correction.article}
          excerpts={question.correction.excerpts}
          comment={question.correction.comment}
          summaries={question.correction.summaries}
        />
      </CardContent>
    </Card>
  )
}
