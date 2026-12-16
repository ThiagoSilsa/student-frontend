// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Lib
import { pageOffsetOf } from '../lib/question-paging.lib'

// Constants
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

// Types
import type { QuestionListScope } from '../types/questions.types'

/** O que a lista precisa. */
type QuestionListInput = {
  /** O curso (talvez nenhum) e os filtros, ou o caderno; `null` enquanto o recorte não chega. */
  scope: QuestionListScope | null
  /** O instante em que os filtros foram aplicados (regras de Questões, §3.3). */
  statusAt: string
  /** A página aberta, a partir de 1. */
  page: number
  /** Quantas questões por página (§3.8). */
  pageSize: number
}

/**
 * As questões da página aberta (regras de Questões, §4.10; ADR 0002, adendo
 * de Questões), do curso com os filtros ou do caderno (§4.8). A lista não se
 * refaz sozinha enquanto o aluno resolve: só com outra chave (filtro, curso,
 * caderno, página, tamanho) ou ao voltar à página (§3.3).
 *
 * @param input - Recorte, instante da situação, página e tamanho.
 * @returns A consulta da página.
 */
export function useQuestionList({ scope, statusAt, page, pageSize }: QuestionListInput) {
  const offset = pageOffsetOf(page, pageSize)
  // Um recorte vazio só para a chave, enquanto a consulta espera o curso.
  const keyScope: QuestionListScope = scope ?? {
    kind: 'course',
    courseId: '',
    questionScope: 'course',
    filters: {},
  }

  const queryKey = questionQueryKeys.list(keyScope, statusAt, offset, pageSize)
  // O recorte e o instante, sem a página: trocar só a página guarda a anterior.
  const sliceKey = JSON.stringify(queryKey.slice(0, -2))

  return useQuery({
    queryKey,
    queryFn: () => questionsService.list({ scope: keyScope, statusAt, offset, limit: pageSize }),
    enabled: scope !== null,
    // §4.12: ao trocar de página no mesmo recorte, o total e a navegação
    // ficam na tela enquanto a página nova chega.
    placeholderData: (previous, previousQuery) =>
      previousQuery && JSON.stringify(previousQuery.queryKey.slice(0, -2)) === sliceKey
        ? previous
        : undefined,
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}
