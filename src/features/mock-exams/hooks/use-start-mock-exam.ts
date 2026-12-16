// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// Router
import { useNavigate } from '@tanstack/react-router'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import mockExamsService from '../services/mock-exams.service'

// Constants
import { mockExamQueryKeys } from '../constants/mock-exams-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

/**
 * Começa a prova, ou continua a que está em andamento, e a abre (regras de
 * Simulados, §3.2 e §7.3).
 *
 * @returns A mutação, com o id do simulado.
 */
export function useStartMockExam() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: (mockExamId: string) => mockExamsService.start(mockExamId),
    onSuccess: async (attempt) => {
      queryClient.setQueryData(mockExamQueryKeys.attempt(attempt.id), attempt)
      await queryClient.invalidateQueries({
        queryKey: mockExamQueryKeys.detail(attempt.mockExamId),
        refetchType: 'none',
      })
      await queryClient.invalidateQueries({
        queryKey: mockExamQueryKeys.list(attempt.courseId),
        refetchType: 'none',
      })
      void navigate({
        to: '/mock-exams/attempts/$attemptId',
        params: { attemptId: attempt.id },
      })
    },
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}
