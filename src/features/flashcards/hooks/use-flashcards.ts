// TanStack Query
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import flashcardsService from '../services/flashcards.service'

// Constants
import { flashcardQueryKeys } from '../constants/flashcards-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'
import { refetchDelayUntilReturn } from '#/shared/lib/flashcard-return.lib'

// Types
import type { FlashcardGrade } from '#/shared/types/student-activity.types'
import type { FlashcardSessionMode } from '../types/flashcards.types'

/**
 * O baralho do curso ativo, com o lote do dia (regras de Flashcards, §2 e §4).
 * Com card voltando em minutos, pede de novo quando ele vence, para o número
 * subir sem recarregar (§4.7).
 *
 * @param courseId - O curso ativo, ou `null` sem curso: todo o catálogo (§2.5).
 * @returns A consulta.
 */
export function useFlashcardDeck(courseId: string | null) {
  return useQuery({
    queryKey: flashcardQueryKeys.deck(courseId),
    queryFn: () => flashcardsService.deck(courseId),
    refetchInterval: (query) =>
      refetchDelayUntilReturn(query.state.data?.nextReturnAt ?? null, Date.now()),
  })
}

/**
 * A fila de uma sessão (§5.1). Ela é a do começo: não se refaz sozinha, e sai
 * do cache quando a sessão fecha, para a próxima começar da fila nova.
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param mode - O lote do dia ou o assunto.
 * @param topicId - O assunto, no modo `topic`.
 * @returns A consulta.
 */
export function useFlashcardSession(
  courseId: string | null,
  mode: FlashcardSessionMode,
  topicId: string | null,
) {
  return useQuery({
    queryKey: flashcardQueryKeys.session(courseId, mode, topicId),
    queryFn: () => flashcardsService.session(courseId, mode, topicId ?? undefined),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}

/**
 * Grava um dos quatro botões (§3.1 e §5.6). O que depende das revisões (o
 * baralho, o Início) fica velho e se refaz quando a tela dele abrir; a fila
 * da sessão não muda (§5.1). A sessão passa ao próximo card no `onSuccess`
 * de cada chamada.
 *
 * @returns A mutação.
 */
export function useReviewFlashcard() {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: ({ flashcardId, grade }: { flashcardId: string; grade: FlashcardGrade }) =>
      flashcardsService.review(flashcardId, grade),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ refetchType: 'none' })
    },
    // §6: o aviso aparece e o card continua na tela.
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}
