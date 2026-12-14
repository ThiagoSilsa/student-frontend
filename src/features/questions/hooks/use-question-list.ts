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
import type { QuestionFilters } from '../types/questions.types'

/** O que a lista precisa. */
type QuestionListInput = {
  courseId: string | null
  filters: QuestionFilters
  /** O instante em que os filtros foram aplicados (regras de Questões, §3.3). */
  statusAt: string
  /** A posição aberta, a partir de 1. */
  position: number
}

/**
 * O bloco de questões que contém a posição aberta (ADR 0002, adendo de
 * Questões). A lista não se refaz sozinha enquanto o aluno resolve: só com
 * outra chave (filtro, curso, bloco) ou ao voltar à página (§3.3). Na última
 * questão do bloco, o seguinte já é buscado.
 *
 * @param input - Curso, filtros, instante da situação e posição.
 * @returns A consulta do bloco.
 */
export function useQuestionList({ courseId, filters, statusAt, position }: QuestionListInput) {
  const queryClient = useQueryClient()
  const offset = chunkOffsetOf(position, QUESTION_CHUNK_SIZE)

  const list = useQuery({
    queryKey: questionQueryKeys.list(courseId ?? '', filters, statusAt, offset),
    queryFn: () =>
      questionsService.list({
        courseId: courseId ?? '',
        filters,
        statusAt,
        offset,
        limit: QUESTION_CHUNK_SIZE,
      }),
    enabled: courseId !== null,
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  const total = list.data?.count
  useEffect(() => {
    if (courseId === null || total === undefined) return
    const next = nextChunkToPrefetch(position, QUESTION_CHUNK_SIZE, total)
    if (next === null) return
    void queryClient.prefetchQuery({
      queryKey: questionQueryKeys.list(courseId, filters, statusAt, next),
      queryFn: () =>
        questionsService.list({
          courseId,
          filters,
          statusAt,
          offset: next,
          limit: QUESTION_CHUNK_SIZE,
        }),
      staleTime: Number.POSITIVE_INFINITY,
    })
  }, [courseId, filters, statusAt, position, total, queryClient])

  return list
}
