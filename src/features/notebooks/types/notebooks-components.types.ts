// Types
import type { NotebookView } from '#/shared/types/notebook.types'
import type { NotebookTab } from './notebooks.types'

/** Props do cartão do caderno. */
export type NotebookCardProps = {
  notebook: NotebookView
  onRename: (notebook: NotebookView) => void
  onReset: (notebook: NotebookView) => void
  onDelete: (notebook: NotebookView) => void
}

/** Props do menu de ações do caderno. */
export type NotebookActionsMenuProps = NotebookCardProps

/** Props da aba vazia. */
export type NotebooksEmptyTabProps = { tab: NotebookTab }

/** Props do aviso da semana em andamento (regras de Cadernos, §5.6). */
export type CurrentWeekNoticeProps = { weekStart: string; wrongQuestions: number }

/** Props da janela do caderno novo. */
export type CreateNotebookDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Props da janela de renomear. */
export type RenameNotebookDialogProps = {
  notebook: NotebookView | null
  onClose: () => void
}
