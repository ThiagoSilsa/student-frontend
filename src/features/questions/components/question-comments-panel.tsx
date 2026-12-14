// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Hooks
import { useCommentActions } from '../hooks/use-comment-actions'
import { useQuestionComments } from '../hooks/use-question-details'

// Components
import { ConfirmDialog } from '#/shared/components/confirm-dialog'
import { QuestionCommentForm } from './question-comment-form'
import { QuestionCommentItem } from './question-comment-item'
import { QuestionPanelError, QuestionPanelLoading } from './question-panel-state'

// Types
import type { QuestionPanelProps } from '../types/questions-components.types'

/**
 * A aba Comentários (regras de Questões, §6): o formulário em cima e a lista,
 * dos mais recentes aos mais antigos. Denunciar pede confirmação (§6.4).
 */
export function QuestionCommentsPanel({ questionId }: QuestionPanelProps) {
  const { t } = useTranslation('questions')
  const comments = useQuestionComments(questionId)
  const actions = useCommentActions(questionId)
  const [reporting, setReporting] = useState<string | null>(null)

  const busyId = actions.toggleLike.isPending
    ? actions.toggleLike.variables
    : actions.report.isPending
      ? actions.report.variables
      : null

  return (
    <div className="flex flex-col gap-4 py-2">
      <QuestionCommentForm
        isSending={actions.create.isPending}
        onSend={(text) => actions.create.mutateAsync(text)}
      />

      {comments.isError ? (
        <QuestionPanelError onRetry={() => void comments.refetch()} />
      ) : !comments.data ? (
        <QuestionPanelLoading />
      ) : comments.data.data.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('comments.empty')}</p>
      ) : (
        <ul className="flex flex-col">
          {comments.data.data.map((comment) => (
            <QuestionCommentItem
              key={comment.id}
              comment={comment}
              isBusy={busyId === comment.id}
              onToggleLike={() => actions.toggleLike.mutate(comment.id)}
              onReport={() => setReporting(comment.id)}
            />
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={reporting !== null}
        onOpenChange={(open) => {
          if (!open) setReporting(null)
        }}
        title={t('comments.report-title')}
        description={t('comments.report-description')}
        confirmLabel={t('comments.report-confirm')}
        cancelLabel={t('comments.report-cancel')}
        isLoading={actions.report.isPending}
        onConfirm={() => {
          if (!reporting) return
          actions.report.mutate(reporting, { onSettled: () => setReporting(null) })
        }}
      />
    </div>
  )
}
