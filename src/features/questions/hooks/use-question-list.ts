// React
import { useEffect } from 'react'

// TanStack Query
import { useQuery, useQueryClient } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Lib
import { chunkOffsetOf, nextChunkToPrefetch } from '../lib/question-navigation.lib'

// Constants
import { QUESTION_CHUNK_SIZE } from '../constants/questions.constants'
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

// Types
import type { QuestionListScope } from '../types/questions.types'

/** O que a lista precisa. */
type QuestionListInput = {
  /** O curso e os filtros, ou o caderno; `null` enquanto o curso não chega. */
  scope: QuestionListScope | null
  /** O instante em que os filtros foram aplicados (regras de Questões, §3.3). */
  statusAt: string
  /** A posição aberta, a partir de 1. */
  position: number
}

/**
 * O bloco de questões que contém a posição aberta (ADR 0002, adendo de
 * Questões), do curso com os filtros ou do caderno (§4.8). A lista não se
 * refaz sozinha enquanto o aluno resolve: só com outra chave (filtro, curso,
 * caderno, bloco) ou ao voltar à página (§3.3). Na última questão do bloco, o
 * seguinte já é buscado.
 *
 * @param input - Recorte, instante da situação e posição.
 * @returns A consulta do bloco.
 */
export function useQuestionList({ scope, statusAt, position }: QuestionListInput) {
  const queryClient = useQueryClient()
  const offset = chunkOffsetOf(position, QUESTION_CHUNK_SIZE)
  // Um recorte vazio só para a chave, enquanto a consulta espera o curso.
  const keyScope: QuestionListScope = scope ?? { kind: 'course', courseId: '', filters: {} }

  const list = useQuery({
    queryKey: questionQueryKeys.list(keyScope, statusAt, offset),
    queryFn: () =>
      questionsService.list({ scope: keyScope, statusAt, offset, limit: QUESTION_CHUNK_SIZE }),
    enabled: scope !== null,
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  const total = list.data?.count
  useEffect(() => {
    if (scope === null || total === undefined) return
    const next = nextChunkToPrefetch(position, QUESTION_CHUNK_SIZE, total)
    if (next === null) return
    void queryClient.prefetchQuery({
      queryKey: questionQueryKeys.list(scope, statusAt, next),
      queryFn: () =>
        questionsService.list({ scope, statusAt, offset: next, limit: QUESTION_CHUNK_SIZE }),
      staleTime: Number.POSITIVE_INFINITY,
    })
  }, [scope, statusAt, position, total, queryClient])

  return list
}
