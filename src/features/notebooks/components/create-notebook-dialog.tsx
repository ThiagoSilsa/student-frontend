// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { Filter, Loader2 } from 'lucide-react'

// Hooks
import { useNotebookActions } from '../hooks/use-notebook-actions'

// Components
import { FormDialog } from '#/shared/components/form-dialog'
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Label } from '#/shared/components/ui/label'

// Constants
import { NOTEBOOK_NAME_MAX_LENGTH } from '#/shared/schemas/notebook.schema'

// Types
import type { CreateNotebookDialogProps } from '../types/notebooks-components.types'

/**
 * "Novo caderno" (regras de Cadernos, §3.2): cria o caderno vazio, que o
 * aluno enche questão a questão, e explica o caminho por filtro, em Questões
 * (§3.1).
 */
export function CreateNotebookDialog({ open, onOpenChange }: CreateNotebookDialogProps) {
  const { t } = useTranslation('notebooks')
  const fieldId = useId()
  const [name, setName] = useState('')
  const { create } = useNotebookActions()
  const canCreate = name.trim() !== '' && !create.isPending

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !create.isPending && onOpenChange(next)}
      title={t('create.title')}
      description={t('create.description')}
      size="md"
    >
      <div className="flex flex-col gap-5">
        <div className="bg-muted/40 flex flex-col items-start gap-2 rounded-lg border px-4 py-3 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <Filter aria-hidden="true" className="size-4" />
            {t('create.by-filter-title')}
          </p>
          <p className="text-muted-foreground">{t('create.by-filter')}</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/questions">{t('create.go-to-questions')}</Link>
          </Button>
        </div>

        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (!canCreate) return
            create.mutate(name.trim(), {
              onSuccess: () => {
                setName('')
                onOpenChange(false)
              },
            })
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${fieldId}-name`}>{t('create.by-question-title')}</Label>
            <p className="text-muted-foreground text-sm">{t('create.by-question')}</p>
            <Input
              id={`${fieldId}-name`}
              value={name}
              maxLength={NOTEBOOK_NAME_MAX_LENGTH}
              placeholder={t('create.placeholder')}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={create.isPending}
              onClick={() => onOpenChange(false)}
            >
              {t('create.cancel')}
            </Button>
            <Button type="submit" disabled={!canCreate}>
              {create.isPending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
              {t('create.submit')}
            </Button>
          </div>
        </form>
      </div>
    </FormDialog>
  )
}
