// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// External libraries
import { toast } from 'sonner'

// Icons
import { BookmarkPlus, Loader2 } from 'lucide-react'

// Hooks
import {
  useCreateNotebook,
  useQuestionNotebooks,
  useToggleNotebookQuestion,
} from '../hooks/use-question-notebooks'

// Components
import { FormDialog } from '#/shared/components/form-dialog'
import { Button } from '#/shared/components/ui/button'
import { Checkbox } from '#/shared/components/ui/checkbox'
import { Input } from '#/shared/components/ui/input'
import { Label } from '#/shared/components/ui/label'

// Constants
import { NOTEBOOK_MAX_QUESTIONS, NOTEBOOK_NAME_MAX_LENGTH } from '#/shared/schemas/notebook.schema'

// Types
import type { SaveToNotebookDialogProps } from '../types/questions-components.types'

/**
 * "Salvar no caderno" (regras de Questões, §4.9; regras de Cadernos, §3.4):
 * os cadernos do aluno, marcados quando já têm a questão. Marcar acrescenta,
 * desmarcar tira, e ali mesmo nasce um caderno novo com a questão.
 */
export function SaveToNotebookDialog({ questionId }: SaveToNotebookDialogProps) {
  const { t } = useTranslation('questions')
  const fieldId = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const { notebooks, containing } = useQuestionNotebooks(questionId, open)
  const toggle = useToggleNotebookQuestion()
  const create = useCreateNotebook(() => {
    setName('')
    toast.success(t('save-notebook.created'))
  })

  const inside = new Set(containing.data?.notebookIds ?? [])
  const mine = notebooks.data?.data ?? []
  const loading = notebooks.isPending || containing.isPending
  const failed = notebooks.isError || containing.isError
  const canCreate = name.trim().length > 0 && !create.isPending

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <BookmarkPlus aria-hidden="true" className="size-4" />
        {t('save-notebook.open')}
      </Button>

      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t('save-notebook.title')}
        description={t('save-notebook.description')}
        size="md"
      >
        <div className="flex flex-col gap-5">
          {loading ? (
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              {t('save-notebook.loading')}
            </p>
          ) : failed ? (
            <div role="alert" className="flex flex-col items-start gap-2 text-sm">
              <p>{t('save-notebook.error')}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void notebooks.refetch()
                  void containing.refetch()
                }}
              >
                {t('error.retry')}
              </Button>
            </div>
          ) : mine.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t('save-notebook.empty')}</p>
          ) : (
            <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
              {mine.map((notebook) => {
                const checked = inside.has(notebook.id)
                const full = !checked && notebook.questionCount >= NOTEBOOK_MAX_QUESTIONS
                return (
                  <li key={notebook.id} className="flex items-center gap-3 rounded-md px-1 py-1.5">
                    <Checkbox
                      id={`${fieldId}-${notebook.id}`}
                      checked={checked}
                      disabled={toggle.isPending || full}
                      onCheckedChange={(value) =>
                        toggle.mutate({
                          notebookId: notebook.id,
                          questionId,
                          add: value === true,
                        })
                      }
                    />
                    <Label
                      htmlFor={`${fieldId}-${notebook.id}`}
                      className="flex flex-1 items-center justify-between gap-2 font-normal"
                    >
                      <span className="truncate">{notebook.name}</span>
                      <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                        {full
                          ? t('save-notebook.full')
                          : t('save-notebook.count', { count: notebook.questionCount })}
                      </span>
                    </Label>
                  </li>
                )
              })}
            </ul>
          )}

          <form
            className="flex flex-col gap-2 border-t pt-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!canCreate) return
              create.mutate({ source: 'manual', name: name.trim(), questionIds: [questionId] })
            }}
          >
            <Label htmlFor={`${fieldId}-name`}>{t('save-notebook.new-label')}</Label>
            <div className="flex gap-2">
              <Input
                id={`${fieldId}-name`}
                value={name}
                maxLength={NOTEBOOK_NAME_MAX_LENGTH}
                placeholder={t('save-notebook.new-placeholder')}
                onChange={(event) => setName(event.target.value)}
              />
              <Button type="submit" disabled={!canCreate}>
                {create.isPending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
                {t('save-notebook.create')}
              </Button>
            </div>
          </form>
        </div>
      </FormDialog>
    </>
  )
}
