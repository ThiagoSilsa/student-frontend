// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { MoreHorizontal, Pencil, RotateCcw, Trash2 } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/shared/components/ui/dropdown-menu'

// Lib
import { notebookPermissions } from '../lib/notebook-tabs.lib'

// Types
import type { NotebookActionsMenuProps } from '../types/notebooks-components.types'

/**
 * O menu do caderno (regras de Cadernos, §2.2 e §6.2): renomear e apagar o do
 * aluno, reiniciar qualquer um com progresso. Sem ação liberada, o menu some.
 */
export function NotebookActionsMenu({
  notebook,
  onRename,
  onReset,
  onDelete,
}: NotebookActionsMenuProps) {
  const { t } = useTranslation('notebooks')
  const allowed = notebookPermissions(notebook)
  if (!allowed.rename && !allowed.reset && !allowed.remove) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={t('card.actions')}
        >
          <MoreHorizontal aria-hidden="true" className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {allowed.rename && (
          <DropdownMenuItem onSelect={() => onRename(notebook)}>
            <Pencil aria-hidden="true" className="size-4" />
            {t('card.rename')}
          </DropdownMenuItem>
        )}
        {allowed.reset && (
          <DropdownMenuItem onSelect={() => onReset(notebook)}>
            <RotateCcw aria-hidden="true" className="size-4" />
            {t('card.reset')}
          </DropdownMenuItem>
        )}
        {allowed.remove && (
          <DropdownMenuItem variant="destructive" onSelect={() => onDelete(notebook)}>
            <Trash2 aria-hidden="true" className="size-4" />
            {t('card.delete')}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
