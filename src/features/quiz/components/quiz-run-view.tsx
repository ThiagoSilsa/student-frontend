// React
import { useEffect, useMemo, useRef } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { AlternativeList, AnswerSubmitBar } from '#/shared/components/question-view'
import { RichText } from '#/shared/components/rich-text'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent } from '#/shared/components/ui/card'
import { Progress } from '#/shared/components/ui/progress'
import { QuizCorrectionView } from './quiz-correction-view'

// Lib
import {
  answerLabel,
  canConfirm,
  countCorrect,
  currentItemId,
  currentRecord,
  isLastItem,
  itemOptions,
  optionAppearance,
  runProgress,
} from '../lib/quiz-run.lib'

// Types
import type { QuizRunViewProps } from '../types/quiz-components.types'

/**
 * A rodada (regras de Quiz, §5): a posição e os acertos, a barra, o item, as
 * respostas como as alternativas de Questões (marcar, cortar e "Responder",
 * §5.6), a correção e "Próximo" ou "Ver resultado".
 */
export function QuizRunView({
  detail,
  run,
  isSending,
  onSelect,
  onCut,
  onConfirm,
  onNext,
  onEnd,
}: QuizRunViewProps) {
  const { t } = useTranslation('quiz')
  const itemId = currentItemId(run)
  const record = currentRecord(run)
  const nextButton = useRef<HTMLButtonElement>(null)

  // Com a correção na tela, o foco vai para "Próximo": o Enter segue (§5.7).
  useEffect(() => {
    if (record) nextButton.current?.focus({ preventScroll: true })
  }, [record])

  const values = itemOptions(detail, run.optionOrders, itemId)
  // Cada item tem a própria lista (`key`): o seguinte não desbota das cores
  // do anterior. Dentro do item, os textos só mudam se o conteúdo mudar: o
  // quiz buscado de novo depois da resposta traz os mesmos, e a lista não pode
  // recomeçar no meio do efeito (regras de Questões, §4.16).
  const labelsKey = JSON.stringify(values.map((value) => answerLabel(detail, value)))
  const labels = useMemo<string[]>(() => JSON.parse(labelsKey), [labelsKey])
  // §5.6: no classificar, a tecla de cada lista; no escolher, A a E.
  const letters = detail.kind === 'classify' ? detail.lists.map((list) => list.key) : undefined
  const cutIndexes = values.flatMap((value, index) =>
    run.draft.cut.includes(value) ? [index] : [],
  )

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

          <AlternativeList
            key={itemId}
            alternatives={labels}
            letters={letters}
            appearanceOf={(index) => optionAppearance(run, values[index] ?? '')}
            cut={cutIndexes}
            locked={record !== undefined || isSending}
            onSelect={onSelect}
            onCut={onCut}
          />

          {!record && (
            <AnswerSubmitBar
              canSubmit={canConfirm(run)}
              isSending={isSending}
              needsChoice={run.draft.selected === null}
              onSubmit={onConfirm}
            />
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
