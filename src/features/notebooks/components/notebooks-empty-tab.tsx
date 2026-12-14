// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { NotebookPen } from 'lucide-react'

// Types
import type { NotebooksEmptyTabProps } from '../types/notebooks-components.types'

/** A aba sem caderno diz o que falta (regras de Cadernos, §6.3). */
export function NotebooksEmptyTab({ tab }: NotebooksEmptyTabProps) {
  const { t } = useTranslation('notebooks')
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <NotebookPen aria-hidden="true" className="text-muted-foreground size-8" />
      <p className="max-w-md text-sm">{t(`empty.${tab}`)}</p>
    </div>
  )
}
