// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { Puzzle } from 'lucide-react'

// Components
import { SectionCard } from '#/shared/components/section-card'
import { Button } from '#/shared/components/ui/button'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { accuracyPercent } from '../lib/performance.lib'

// Types
import type { QuizHistoryItem } from '../types/performance.types'

const TH = 'px-3 py-2 font-medium'

/** Props do histórico de quizzes. */
type QuizHistoryProps = {
  items: readonly QuizHistoryItem[]
  /** Se o vazio leva aos quizzes: sem curso, o servidor diz que não (§4.20, D68). */
  hasQuizzes: boolean
}

/**
 * O histórico de quizzes, global (regras de Desempenho, §8). Vazio, convida
 * aos quizzes só quando o servidor diz que há (§4.20).
 */
export function QuizHistory({ items, hasQuizzes }: QuizHistoryProps) {
  const { t, i18n } = useTranslation('performance')
  const locale = languageTag(i18n.language)

  return (
    <SectionCard icon={Puzzle} title={t('quizzes.title')} description={t('quizzes.subtitle')}>
      {items.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted-foreground text-sm">{t('quizzes.empty')}</p>
          {hasQuizzes && (
            <Button asChild variant="outline" size="sm">
              <Link to="/quiz">{t('quizzes.go')}</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs">
              <tr>
                <th scope="col" className={`${TH} text-left`}>
                  {t('quizzes.column-quiz')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('quizzes.column-seen')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('quizzes.column-mastered')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('quizzes.column-answers')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('quizzes.column-accuracy')}
                </th>
                <th scope="col" className={`${TH} text-left`}>
                  {t('quizzes.column-last')}
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const percent = accuracyPercent(item.correct, item.answers)
                return (
                  <tr key={item.quizId} className="border-t align-top">
                    <th scope="row" className="px-3 py-2 text-left font-normal">
                      {item.name}
                      <span className="text-muted-foreground block text-xs">
                        {item.disciplineName}
                      </span>
                    </th>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {t('quizzes.of-total', { value: item.seen, total: item.itemCount })}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {t('quizzes.of-total', { value: item.mastered, total: item.itemCount })}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{item.answers}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {percent === null ? t('dash') : t('percent', { value: percent })}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap tabular-nums">
                      {formatDateTime(item.lastAnsweredAt, locale)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}
