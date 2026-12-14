// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import studentProfileService from '#/shared/services/student-profile.service'

// Constants
import { COURSE_SCOPE_KEY, studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

/**
 * Grava os cursos do aluno (regras de cursos e recorte, §5.1, §5.3 e §5.5).
 * Fica em `shared` porque a escolha de cursos e Minha conta o usam (ADR 0006,
 * decisão 5).
 *
 * O aluno devolvido entra no cache na hora; a lista dos cursos dele e o que é
 * recortado pelo curso são buscados de novo, porque o curso ativo pode ter
 * mudado (ADR 0002, adendo de 2026-12-14).
 *
 * @returns A mutação.
 */
export function useSaveMyCourses() {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  return useMutation({
    mutationFn: (courseIds: string[]) => studentProfileService.updateMyCourses(courseIds),
    onSuccess: async (me) => {
      queryClient.setQueryData(studentQueryKeys.me, me)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.myCourses }),
        queryClient.invalidateQueries({ queryKey: COURSE_SCOPE_KEY }),
      ])
    },
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })
}
