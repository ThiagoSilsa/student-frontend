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
import type {
  QuestionList,
  QuestionListScope,
  ReportQuestionPayload,
} from '../types/questions.types'

/**
 * Reporta um problema na questão (regras de Questões, §9). A denúncia entra
 * na questão das listas do recorte (curso ou caderno) que já estão no cache,
 * para o selo aparecer sem buscar a lista de novo (§3.3).
 *
 * @param scope - O recorte aberto.
 * @param onSent - O que a tela faz depois de enviar (fechar a janela).
 * @returns A mutação.
 */
export function useReportQuestion(scope: QuestionListScope | null, onSent: () => void) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('questions')
  const { t: tCommon } = useTranslation('common')

  return useMutation({
    mutationFn: ({ questionId, payload }: { questionId: string; payload: ReportQuestionPayload }) =>
      questionsService.report(questionId, payload),
    onSuccess: (report, { questionId }) => {
      if (scope) {
        queryClient.setQueriesData<QuestionList>(
          { queryKey: questionQueryKeys.lists(scope) },
          (current) =>
            current
              ? {
                  ...current,
                  data: current.data.map((question) =>
                    question.id === questionId ? { ...question, myReport: report } : question,
                  ),
                }
              : current,
        )
      }
      toast.success(t('report.sent'))
      onSent()
    },
    onError: (error) => {
      toast.error(tCommon(getAPIErrorTranslationKey(error)))
    },
  })
}
