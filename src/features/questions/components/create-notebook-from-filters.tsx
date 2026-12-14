// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { useNavigate } from '@tanstack/react-router'

// External libraries
import { toast } from 'sonner'

// Icons
import { Loader2, NotebookPen } from 'lucide-react'

// Hooks
import { useCreateNotebook } from '../hooks/use-question-notebooks'

// Components
import { FormDialog } from '#/shared/components/form-dialog'
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Label } from '#/shared/components/ui/label'

// Lib
import { notebookCreationCheck } from '../lib/question-notebook.lib'

// Constants
import { NOTEBOOK_MAX_QUESTIONS, NOTEBOOK_NAME_MAX_LENGTH } from '#/shared/schemas/notebook.schema'

// Types
import type { CreateNotebookFromFiltersProps } from '../types/questions-components.types'

/**
 * "Criar caderno" com os filtros em uso (regras de Questões, §3.7; regras de
 * Cadernos, §3.1): o nome e quantas questões entram. Sem questão, ou com
 * mais de 500, não cria. Criado, o aviso oferece abrir o caderno.
 */
export function CreateNotebookFromFilters({
  courseId,
  filters,
  total,
  statusAt,
}: CreateNotebookFromFiltersProps) {
  const { t } = useTranslation('questions')
  const navigate = useNavigate()
  const fieldId = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const create = useCreateNotebook((notebook) => {
    setOpen(false)
    setName('')
    toast.success(t('create-notebook.created'), {
      action: {
        label: t('create-notebook.open-notebook'),
        onClick: () =>
          void navigate({ to: '/notebooks/$notebookId', params: { notebookId: notebook.id } }),
      },
    })
  })

  const check = notebookCreationCheck(total, NOTEBOOK_MAX_QUESTIONS)
  const canCreate = courseId !== null && check === 'ok' && name.trim() !== '' && !create.isPending

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={courseId === null || check !== 'ok'}
        title={
          check === 'too-many'
            ? t('create-notebook.too-many', { max: NOTEBOOK_MAX_QUESTIONS })
            : undefined
        }
        onClick={() => setOpen(true)}
      >
        <NotebookPen aria-hidden="true" className="size-4" />
        {t('create-notebook.open')}
      </Button>

      <FormDialog
        open={open}
        onOpenChange={(next) => !create.isPending && setOpen(next)}
        title={t('create-notebook.title')}
        description={t('create-notebook.description', { count: total ?? 0 })}
        size="md"
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (!canCreate || courseId === null) return
            create.mutate({
              source: 'filters',
              name: name.trim(),
              courseId,
              statusAt,
              filters: Object.fromEntries(
                Object.entries(filters).filter(
                  (entry): entry is [string, string] => typeof entry[1] === 'string',
                ),
              ),
            })
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${fieldId}-name`}>{t('create-notebook.name')}</Label>
            <Input
              id={`${fieldId}-name`}
              value={name}
              maxLength={NOTEBOOK_NAME_MAX_LENGTH}
              placeholder={t('create-notebook.placeholder')}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={create.isPending}
              onClick={() => setOpen(false)}
            >
              {t('create-notebook.cancel')}
            </Button>
            <Button type="submit" disabled={!canCreate}>
              {create.isPending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
              {t('create-notebook.create')}
            </Button>
          </div>
        </form>
      </FormDialog>
    </>
  )
}
