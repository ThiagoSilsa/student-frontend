// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Badge } from '#/shared/components/ui/badge'

// Types
import type { VerdictBadgeProps } from '../types/mock-exams-components.types'

/** O resultado do corte num selo (regras de Simulados, §6.4). Sem corte, nada. */
export function VerdictBadge({ verdict }: VerdictBadgeProps) {
  const { t } = useTranslation('mockExams')
  if (verdict === null) return null
  const variant =
    verdict === 'passed' ? 'success' : verdict === 'failed' ? 'destructive' : 'secondary'
  return <Badge variant={variant}>{t(`verdict.${verdict}`)}</Badge>
}
