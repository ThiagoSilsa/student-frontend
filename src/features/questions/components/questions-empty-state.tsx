// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { SearchX } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

/** Props do recorte vazio. */
type QuestionsEmptyStateProps = {
  /** Se há filtro em uso: o vazio é dos filtros, e não do curso. */
  filtered: boolean
  onClear: () => void
}

/** O recorte sem questão (regras de Questões, §3.6). */
export function QuestionsEmptyState({ filtered, onClear }: QuestionsEmptyStateProps) {
  const { t } = useTranslation('questions')
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <SearchX aria-hidden="true" className="text-muted-foreground size-8" />
      <p className="font-medium">{t(filtered ? 'empty.filters' : 'empty.course')}</p>
      {filtered && (
        <Button type="button" variant="outline" onClick={onClear}>
          {t('empty.clear')}
        </Button>
      )}
    </div>
  )
}
