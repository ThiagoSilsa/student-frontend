// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import questionsService from '../services/questions.service'

// Constants
import { questionQueryKeys } from '../constants/questions-query-keys.constant'

// Types
import type { QuestionFilters } from '../types/questions.types'

/** O que as opções precisam. */
type QuestionFilterOptionsInput = {
  /** O curso ativo, ou `null` enquanto ele carrega. */
  courseId: string | null
  /** Os filtros em uso: cada opção conta com os outros (§3.14). */
  filters: QuestionFilters
  /** O instante em que os filtros foram aplicados (§3.3). */
  statusAt: string
}

/**
 * As opções dos filtros no curso ativo, com a contagem de faceta de cada uma
 * (regras de Questões, §3.1 e §3.14). A consulta se refaz a cada mudança de
 * filtro; enquanto a nova não chega, ficam os números anteriores do mesmo
 * curso, para o painel não piscar.
 *
 * @param input - Curso, filtros em uso e instante da situação.
 * @returns A consulta das opções.
 */
export function useQuestionFilterOptions({
  courseId,
  filters,
  statusAt,
}: QuestionFilterOptionsInput) {
  const course = courseId ?? ''
  return useQuery({
    queryKey: questionQueryKeys.filterOptions(course, filters, statusAt),
    queryFn: () => questionsService.getFilterOptions({ courseId: course, filters, statusAt }),
    enabled: courseId !== null,
    // §3.14: os números anteriores ficam enquanto os novos chegam, só no mesmo curso.
    placeholderData: (previous) => (previous?.courseId === courseId ? previous : undefined),
  })
}
