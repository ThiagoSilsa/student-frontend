// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Badge } from '#/shared/components/ui/badge'

/** O selo do ponto de doutrina (regras de Aprendizado, §3.4). */
export function DoctrineBadge() {
  const { t } = useTranslation('summaryContent')
  return (
    <Badge
      variant="outline"
      title={t('point.doctrine-title')}
      className="mr-1 border-violet-500/50 align-middle text-violet-700 dark:text-violet-300"
    >
      {t('point.doctrine')}
    </Badge>
  )
}
