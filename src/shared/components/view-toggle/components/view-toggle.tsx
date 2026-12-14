// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { LayoutGrid, List } from 'lucide-react'

// Components
import { ToggleGroup, ToggleGroupItem } from '#/shared/components/ui/toggle-group'

// Types
import type { ViewToggleProps, ViewToggleValue } from '../types/view-toggle.types'

/** Os dois botões que trocam uma listagem entre cards e lista. */
export function ViewToggle({ value, onChange }: ViewToggleProps) {
  const { t } = useTranslation('common')

  return (
    <ToggleGroup
      type="single"
      value={value}
      aria-label={t('view-toggle.label')}
      onValueChange={(next) => {
        // O Radix devolve vazio ao clicar no botão já ligado: a escolha fica.
        if (next) onChange(next as ViewToggleValue)
      }}
    >
      <ToggleGroupItem
        value="grid"
        aria-label={t('view-toggle.grid')}
        title={t('view-toggle.grid')}
      >
        <LayoutGrid className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem
        value="list"
        aria-label={t('view-toggle.list')}
        title={t('view-toggle.list')}
      >
        <List className="h-4 w-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
