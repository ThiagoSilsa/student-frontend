// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Loader2 } from 'lucide-react'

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
import type { RenameNotebookDialogProps } from '../types/notebooks-components.types'

/** Renomear o caderno do aluno (regras de Cadernos, §3.3). */
export function RenameNotebookDialog({ notebook, onClose }: RenameNotebookDialogProps) {
  const { t } = useTranslation('notebooks')
  const fieldId = useId()
  const [name, setName] = useState(notebook?.name ?? '')
  const { rename } = useNotebookActions()
  const canSave = notebook !== null && name.trim() !== '' && !rename.isPending

  return (
    <FormDialog
      open={notebook !== null}
      onOpenChange={(open) => !open && !rename.isPending && onClose()}
      title={t('rename.title')}
      description={t('rename.description')}
      size="md"
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (!canSave) return
          rename.mutate({ notebookId: notebook.id, name: name.trim() }, { onSuccess: onClose })
        }}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${fieldId}-name`}>{t('rename.label')}</Label>
          <Input
            id={`${fieldId}-name`}
            value={name}
            maxLength={NOTEBOOK_NAME_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={rename.isPending} onClick={onClose}>
            {t('rename.cancel')}
          </Button>
          <Button type="submit" disabled={!canSave}>
            {rename.isPending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
            {t('rename.save')}
          </Button>
        </div>
      </form>
    </FormDialog>
  )
}
