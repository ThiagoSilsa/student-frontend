// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { RotateCcw } from 'lucide-react'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/shared/components/ui/card'
import { QuizConfusionTable } from './quiz-confusion-table'
import { QuizGroupScores } from './quiz-group-scores'

// Lib
import { answerLabel, countCorrect, percentOf, wrongRecords } from '../lib/quiz-run.lib'

// Types
import type { QuizResultProps } from '../types/quiz-components.types'

/**
 * O resultado da rodada (regras de Quiz, §7): os acertos, o domínio geral já
 * com a rodada, onde confundiu (classificar) ou o acerto por grupo
 * (escolher), os erros e "Refazer os erros".
 */
export function QuizResult({ detail, records, onRedo, onBack }: QuizResultProps) {
  const { t } = useTranslation('quiz')
  const correct = countCorrect(records)
  const wrong = wrongRecords(records)
  const textOf = (itemId: string) => {
    if (detail.kind === 'classify') return detail.items.find((item) => item.id === itemId)?.text
    return detail.items.find((item) => item.id === itemId)?.context
  }

  return (
    <Card className="gap-5 py-5">
      <CardHeader className="flex flex-col gap-1 px-5">
        <CardTitle className="text-lg">
          {t('result.title', {
            correct,
            total: records.length,
            percent: percentOf(correct, records.length),
          })}
        </CardTitle>
        <p className="text-muted-foreground text-sm">
          {t('result.mastery', {
            mastered: detail.stats.mastered,
            total: detail.stats.itemCount,
          })}
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 px-5">
        {detail.kind === 'classify' ? (
          <QuizConfusionTable detail={detail} records={records} />
        ) : (
          <QuizGroupScores detail={detail} records={records} />
        )}

        {wrong.length > 0 ? (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">{t('result.errors')}</h3>
            <ul className="flex flex-col gap-3">
              {wrong.map(({ itemId, correction }) => (
                <li
                  key={itemId}
                  className="flex flex-col gap-1 rounded-lg border px-3 py-2 text-sm"
                >
                  <p className="font-medium">
                    {t('result.error-line', {
                      answer: answerLabel(detail, correction.answer),
                      given: answerLabel(detail, correction.given),
                    })}
                  </p>
                  <RichText text={textOf(itemId) ?? ''} className="leading-relaxed" />
                  {correction.hint && (
                    <RichText text={correction.hint} className="text-muted-foreground text-xs" />
                  )}
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="font-medium text-emerald-700 dark:text-emerald-400">{t('result.none')}</p>
        )}

        <div className="flex flex-wrap gap-2">
          {wrong.length > 0 && (
            <Button onClick={() => onRedo(wrong.map((record) => record.itemId))}>
              <RotateCcw aria-hidden="true" className="size-4" />
              {t('result.redo', { count: wrong.length })}
            </Button>
          )}
          <Button variant="outline" onClick={onBack}>
            {t('result.back')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
