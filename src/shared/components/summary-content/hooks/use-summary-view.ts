// Query
import { useQuery } from '@tanstack/react-query'

// Services
import summaryContentService from '#/shared/services/summary-content.service'

// Providers
import { useActiveCourseIdOrNull } from '#/app/providers/student-course-provider'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

/**
 * O resumo da janela do gabarito (regras de Questões, §5.4). Só busca com a
 * janela aberta: a correção leva apenas o título, e o corpo pesa (ADR 0005,
 * adendo do resumo em shared). O conteúdo muda pouco, e a janela reaberta
 * mostra o que já veio. A disciplina é a do edital do curso ativo (regras de
 * Questões, §4.17).
 *
 * @param summaryId - O resumo indicado pela correção.
 * @param open - Se a janela está aberta.
 */
export function useSummaryView(summaryId: string, open: boolean) {
  const courseId = useActiveCourseIdOrNull()
  return useQuery({
    queryKey: studentQueryKeys.summary(courseId, summaryId),
    queryFn: () => summaryContentService.get(summaryId, courseId),
    enabled: open,
    staleTime: 5 * 60_000,
  })
}
