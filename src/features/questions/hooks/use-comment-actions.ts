// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import questionsService from '../services/questions.service'

// Constants
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

// Types
import type { QuestionCommentList, QuestionCommentView } from '../types/questions.types'

/**
 * Comentar, curtir e denunciar comentário numa questão (regras de Questões,
 * §6.2 a §6.4). A lista no cache muda com o que o servidor devolveu, sem
 * buscar de novo.
 *
 * @param questionId - A questão.
 * @returns As três mutações.
 */
export function useCommentActions(questionId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('questions')
  const { t: tCommon } = useTranslation('common')
  const key = questionQueryKeys.comments(questionId)

  const showError = (error: unknown) => {
    toast.error(tCommon(getAPIErrorTranslationKey(error)))
  }

  /** Troca um comentário da lista pelo que o servidor devolveu. */
  const patchComment = (commentId: string, patch: Partial<QuestionCommentView>) => {
    queryClient.setQueryData<QuestionCommentList>(key, (current) =>
      current
        ? {
            ...current,
            data: current.data.map((comment) =>
              comment.id === commentId ? { ...comment, ...patch } : comment,
            ),
          }
        : current,
    )
  }

  const create = useMutation({
    mutationFn: (text: string) => questionsService.createComment(questionId, text),
    onSuccess: (comment) => {
      queryClient.setQueryData<QuestionCommentList>(key, (current) =>
        current ? { data: [comment, ...current.data], count: current.count + 1 } : current,
      )
      toast.success(t('comments.sent'))
    },
    onError: showError,
  })

  const toggleLike = useMutation({
    mutationFn: (commentId: string) => questionsService.toggleCommentLike(commentId),
    onSuccess: (result) => {
      patchComment(result.commentId, { likedByMe: result.liked, likes: result.likes })
    },
    onError: showError,
  })

  const report = useMutation({
    mutationFn: (commentId: string) => questionsService.reportComment(commentId),
    onSuccess: (comment) => {
      patchComment(comment.id, comment)
      toast.success(t('comments.report-done'))
    },
    onError: showError,
  })

  return { create, toggleLike, report }
}
