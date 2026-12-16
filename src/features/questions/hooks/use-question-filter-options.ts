// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Constants
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

// Types
import type { QuestionFilters, QuestionScope } from '../types/questions.types'

/** O que as opções precisam. */
type QuestionFilterOptionsInput = {
  /** O curso ativo, ou `null` sem curso: o catálogo inteiro (§2.3). */
  courseId: string | null
  /** "Meu curso" ou "Todas as questões" (§3.16); sem curso, `all`. */
  scope: QuestionScope
  /** Os filtros em uso: cada opção conta com os outros (§3.14). */
  filters: QuestionFilters
  /** O instante em que os filtros foram aplicados (§3.3). */
  statusAt: string
  /** Se a consulta sai; por padrão, sai. */
  enabled?: boolean
}

/**
 * As opções dos filtros no curso ativo, ou no catálogo inteiro em "Todas as
 * questões" (§3.16), com a contagem de faceta de cada uma (regras de
 * Questões, §3.1 e §3.14). A consulta se refaz a cada mudança de filtro;
 * enquanto a nova não chega, ficam os números anteriores do mesmo recorte,
 * para o painel não piscar.
 *
 * @param input - Curso, escopo, filtros em uso e instante da situação.
 * @returns A consulta das opções.
 */
export function useQuestionFilterOptions({
  courseId,
  scope,
  filters,
  statusAt,
  enabled = true,
}: QuestionFilterOptionsInput) {
  return useQuery({
    queryKey: questionQueryKeys.filterOptions(courseId, scope, filters, statusAt),
    queryFn: () => questionsService.getFilterOptions({ courseId, scope, filters, statusAt }),
    enabled,
    // §3.14: os números anteriores ficam enquanto os novos chegam, só no mesmo
    // recorte (o mesmo curso e o mesmo escopo, ou sem curso).
    placeholderData: (previous) =>
      previous?.courseId === courseId && previous.scope === scope ? previous : undefined,
  })
}
