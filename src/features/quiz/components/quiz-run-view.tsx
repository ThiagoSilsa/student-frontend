// React
import { useEffect, useRef } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent } from '#/shared/components/ui/card'
import { Progress } from '#/shared/components/ui/progress'
import { QuizCorrectionView } from './quiz-correction-view'
import { QuizOptions } from './quiz-options'

// Constants
import { CHOICE_LETTERS } from '../constants/quiz.constants'

// Lib
import {
  answerLabel,
  countCorrect,
  currentItemId,
  currentOptions,
  currentRecord,
  isLastItem,
  runProgress,
} from '../lib/quiz-run.lib'

// Types
import type { QuizOptionAppearance, QuizRunViewProps } from '../types/quiz-components.types'

/**
 * A rodada (regras de Quiz, §5): a posição e os acertos, a barra, o item, os
 * botões de resposta, a correção e "Próximo" ou "Ver resultado".
 */
export function QuizRunView({
  detail,
  run,
  isSending,
  onRespond,
  onNext,
  onEnd,
}: QuizRunViewProps) {
  const { t } = useTranslation('quiz')
  const itemId = currentItemId(run)
  const record = currentRecord(run)
  const nextButton = useRef<HTMLButtonElement>(null)

  // Com a correção na tela, o foco vai para "Próximo": o Enter segue (§5.4).
  useEffect(() => {
    if (record) nextButton.current?.focus({ preventScroll: true })
  }, [record])

  const values = currentOptions(detail, run)
  const options = values.map((value, index) => ({
    value,
    label: answerLabel(detail, value),
    key: detail.kind === 'classify' ? (detail.lists[index]?.key ?? '') : CHOICE_LETTERS[index],
  }))
  const appearanceOf = (value: string): QuizOptionAppearance => {
    if (!record) return 'idle'
    if (value === record.correction.answer) return 'correct'
    if (value === record.correction.given) return 'wrong'
    return 'muted'
  }

  const classifyItem =
    detail.kind === 'classify' ? detail.items.find((item) => item.id === itemId) : undefined
  const choiceItem =
    detail.kind === 'choice' ? detail.items.find((item) => item.id === itemId) : undefined

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>
          {t('run.position', { current: run.index + 1, total: run.queue.length })} ·{' '}
          {t('run.hits', { count: countCorrect(run.records) })}
        </span>
        <Button variant="outline" size="sm" disabled={isSending && !record} onClick={onEnd}>
          {t('run.end')}
        </Button>
      </div>

      <Card className="gap-4 py-5">
        <CardContent className="flex flex-col gap-4 px-5">
          <Progress value={runProgress(run)} aria-label={t('run.progress')} />

          {detail.kind === 'classify' && classifyItem && (
            <>
              <p className="text-muted-foreground text-sm">{detail.prompt}</p>
              <blockquote className="border-primary/40 border-l-4 pl-4 text-base leading-relaxed">
                {classifyItem.text}
              </blockquote>
            </>
          )}
          {choiceItem && (
            <>
              <p className="text-muted-foreground text-sm">{choiceItem.group}</p>
              <blockquote className="border-primary/40 border-l-4 pl-4 text-base leading-relaxed">
                <RichText text={choiceItem.context} />
              </blockquote>
              {choiceItem.prompt && <p className="font-medium">{choiceItem.prompt}</p>}
            </>
          )}

          <QuizOptions
            options={options}
            layout={detail.kind === 'classify' ? 'row' : 'column'}
            appearanceOf={appearanceOf}
            disabled={record !== undefined || isSending}
            onChoose={onRespond}
          />

          {isSending && !record && (
            <p className="text-muted-foreground text-xs" aria-live="polite">
              {t('run.sending')}
            </p>
          )}

          {record && (
            <>
              <QuizCorrectionView detail={detail} correction={record.correction} />
              <div>
                <Button ref={nextButton} onClick={onNext}>
                  {isLastItem(run) ? t('run.result') : t('run.next')}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
