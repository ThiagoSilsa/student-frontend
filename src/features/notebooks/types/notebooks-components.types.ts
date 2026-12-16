// Types
import type { NotebookView } from '#/shared/types/notebook.types'
import type { NotebookErrorItem, NotebookTab } from './notebooks.types'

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

/** Props de uma questão do caderno de erros (regras de Cadernos, §5.7). */
export type NotebookErrorItemProps = {
  notebookId: string
  item: NotebookErrorItem
  /** A posição na ordem das mais erradas, a partir de 1. */
  rank: number
}
