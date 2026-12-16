// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Search, X } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'

// Types
import type { LearnSearchBoxProps } from '../types/learn-components.types'

/** O campo de busca nos resumos do curso (regras de Aprendizado, §7). */
export function LearnSearchBox({ value, onChange }: LearnSearchBoxProps) {
  const { t } = useTranslation('learn')

  return (
    <div className="relative">
      <Search
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t('search.placeholder')}
        aria-label={t('search.label')}
        autoComplete="off"
        className="pr-10 pl-9 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value !== '' && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
          aria-label={t('search.clear')}
          onClick={() => onChange('')}
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      )}
    </div>
  )
}
