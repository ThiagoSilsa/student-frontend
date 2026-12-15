// TanStack Query
import { useQuery } from '@tanstack/react-query'

// Services
import homeService from '../services/home.service'

// Lib
import { homeRefetchDelay } from '../lib/home-refresh.lib'

// Constants
import { studentQueryKeys } from '#/shared/constants/student-query-keys.constant'
import { HOME_NO_COURSE_QUERY_KEY } from '../constants/home.constants'

/**
 * O Início do curso ativo, ou o do aluno sem curso (regras do Início, §2.6).
 * Com curso, a chave começa pelo curso: trocar de curso busca o Início do
 * novo (ADR 0002, adendo de 2026-12-14); sem curso, a chave fica fora do
 * recorte. Pede de novo na virada do dia de Brasília (§9.3) e quando um card
 * de flashcard volta em minutos, para o número subir sem recarregar (§5.3).
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param enabled - Se o aluno e os cursos já chegaram.
 * @returns A consulta do Início.
 */
export function useHomeSummary(courseId: string | null, enabled = true) {
  return useQuery({
    queryKey:
      courseId === null
        ? HOME_NO_COURSE_QUERY_KEY
        : [...studentQueryKeys.courseScope(courseId), 'home'],
    queryFn: () => homeService.getSummary(courseId),
    enabled,
    refetchInterval: (query) =>
      homeRefetchDelay(query.state.data?.flashcards?.nextReturnAt ?? null, Date.now()),
  })
}
