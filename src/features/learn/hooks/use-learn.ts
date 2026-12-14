// TanStack Query
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import learnService from '../services/learn.service'

// Constants
import { LEARN_KEY_SEGMENT, learnQueryKeys } from '../constants/learn-query-keys.constant'
import { LEARN_SEARCH_MIN_LENGTH } from '../constants/learn.constants'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

/**
 * O índice do curso ativo (regras de Aprendizado, §2).
 *
 * @param courseId - O curso ativo, ou `null` enquanto carrega.
 * @returns A consulta.
 */
export function useLearnIndex(courseId: string | null) {
  return useQuery({
    queryKey: learnQueryKeys.index(courseId ?? ''),
    queryFn: () => learnService.index(courseId ?? ''),
    enabled: courseId !== null,
  })
}

/**
 * O assunto aberto, com os resumos e o mapa (§2.3, §3 e §6).
 *
 * @param courseId - O curso ativo.
 * @param topicId - O assunto, ou `null` enquanto o índice carrega.
 * @returns A consulta.
 */
export function useLearnTopic(courseId: string | null, topicId: string | null) {
  return useQuery({
    queryKey: learnQueryKeys.topic(courseId ?? '', topicId ?? ''),
    queryFn: () => learnService.topic(courseId ?? '', topicId ?? ''),
    enabled: courseId !== null && topicId !== null,
  })
}

/**
 * A busca nos resumos do curso, com 2 letras ou mais (§7.1). Enquanto o
 * termo muda, o resultado anterior fica na tela.
 *
 * @param courseId - O curso ativo.
 * @param query - O termo, já sem espaços nas bordas.
 * @returns A consulta.
 */
export function useLearnSearch(courseId: string | null, query: string) {
  return useQuery({
    queryKey: learnQueryKeys.search(courseId ?? '', query),
    queryFn: () => learnService.search(courseId ?? '', query),
    enabled: courseId !== null && query.length >= LEARN_SEARCH_MIN_LENGTH,
    placeholderData: keepPreviousData,
  })
}

/**
 * Marca ou desmarca o resumo como revisado (§5). O revisado é global: as
 * consultas do Aprendizado de qualquer curso se refazem, e a contagem do
 * assunto muda na hora (§5.3).
 *
 * @returns A mutação.
 */
export function useSetSummaryReviewed() {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: ({ summaryId, reviewed }: { summaryId: string; reviewed: boolean }) =>
      learnService.setReviewed(summaryId, reviewed),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        predicate: (query) => query.queryKey.includes(LEARN_KEY_SEGMENT),
      })
    },
    // §8: o aviso aparece e o botão fica como estava.
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}
