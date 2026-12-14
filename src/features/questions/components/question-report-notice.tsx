// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Flag } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'

// Lib
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'

// Types
import type { QuestionReportNoticeProps } from '../types/questions-components.types'

/**
 * A denúncia do aluno nesta questão (regras de Questões, §9.3 e §9.4): quando
 * e o tipo, a situação, o selo "alterada desde a sua denúncia" e a resposta
 * da equipe.
 */
export function QuestionReportNotice({ report }: QuestionReportNoticeProps) {
  const { t, i18n } = useTranslation('questions')
  const locale = languageTag(i18n.language)

  return (
    <aside className="bg-muted/40 flex flex-col gap-2 rounded-lg border px-3 py-2.5 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Flag aria-hidden="true" className="text-muted-foreground size-4" />
        <span>
          {t('report.notice', {
            date: formatDayMonthYear(report.createdAt, locale),
            type: t(`report.types.${report.type}`),
          })}
        </span>
        <Badge variant={report.status === 'open' ? 'outline' : 'secondary'}>
          {t(report.status === 'open' ? 'report.status-open' : 'report.status-resolved')}
        </Badge>
        {report.changedSince && <Badge variant="success">{t('report.changed')}</Badge>}
      </div>
      {report.text && <p className="text-muted-foreground italic">“{report.text}”</p>}
      {report.teamReply && (
        <p>
          <span className="font-medium">{t('report.team-reply')}: </span>
          {report.teamReply}
        </p>
      )}
    </aside>
  )
}
