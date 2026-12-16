// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { ClipboardCheck, TimerOff } from 'lucide-react'

// Components
import { SectionCard } from '#/shared/components/section-card'
import { Button } from '#/shared/components/ui/button'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { accuracyPercent } from '../lib/performance.lib'

// Types
import type { MockExamHistoryItem } from '../types/performance.types'

const TH = 'px-3 py-2 font-medium'

/**
 * O histórico de simulados, de todos os cursos (regras de Desempenho, §7):
 * "Ver resultado" abre a tentativa, com a nota no critério do edital.
 */
export function MockExamHistory({ items }: { items: readonly MockExamHistoryItem[] }) {
  const { t, i18n } = useTranslation('performance')
  const locale = languageTag(i18n.language)

  return (
    <SectionCard
      icon={ClipboardCheck}
      title={t('mock-exams.title')}
      description={t('mock-exams.subtitle')}
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted-foreground text-sm">{t('mock-exams.empty')}</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/mock-exams">{t('mock-exams.go')}</Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs">
              <tr>
                <th scope="col" className={`${TH} text-left`}>
                  {t('mock-exams.column-exam')}
                </th>
                <th scope="col" className={`${TH} text-left`}>
                  {t('mock-exams.column-course')}
                </th>
                <th scope="col" className={`${TH} text-left`}>
                  {t('mock-exams.column-date')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('mock-exams.column-score')}
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t('mock-exams.column-accuracy')}
                </th>
                <th scope="col" className={TH}>
                  <span className="sr-only">{t('mock-exams.open')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const percent = accuracyPercent(item.correctCount, item.questionCount)
                const date = formatDateTime(item.finishedAt, locale)
                return (
                  <tr key={item.attemptId} className="border-t align-top">
                    <th scope="row" className="px-3 py-2 text-left font-normal">
                      {item.name}
                      {item.timedOut && (
                        <span className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
                          <TimerOff aria-hidden="true" className="size-3.5" />
                          {t('mock-exams.timed-out')}
                        </span>
                      )}
                    </th>
                    <td className="px-3 py-2">{item.courseShortName ?? t('dash')}</td>
                    <td className="px-3 py-2 whitespace-nowrap tabular-nums">{date}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {t('mock-exams.score', {
                        correct: item.correctCount,
                        total: item.questionCount,
                      })}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {percent === null ? t('dash') : t('percent', { value: percent })}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button asChild variant="link" size="sm" className="h-auto p-0">
                        <Link
                          to="/mock-exams/attempts/$attemptId"
                          params={{ attemptId: item.attemptId }}
                          aria-label={t('mock-exams.open-label', { name: item.name, date })}
                        >
                          {t('mock-exams.open')}
                        </Link>
                      </Button>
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
