// React
import { useCallback, useEffect, useState } from 'react'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Lib
import {
  quizDisciplineStorageKey,
  readRememberedQuizDiscipline,
  writeRememberedQuizDiscipline,
} from '../lib/quiz-discipline-memory.lib'

/**
 * A disciplina lembrada na lista de quizzes, da conta logada no curso ativo
 * (regras de Quiz, §2.5), ou sem curso, na chave "sem curso" (§2.6). Trocar
 * de curso relê a lembrança do outro curso.
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @returns A escolha lembrada (id, `all` ou nulo) e como gravá-la ou esquecê-la.
 */
export function useQuizDisciplineMemory(courseId: string | null) {
  const { user } = useAuth()
  const key = user?.id ? quizDisciplineStorageKey(user.id, courseId) : null
  const [state, setState] = useState(() => ({
    key,
    value: key ? readRememberedQuizDiscipline(key) : null,
  }))

  // Outra conta ou outro curso: relê a lembrança da chave nova.
  useEffect(() => {
    if (state.key !== key) setState({ key, value: key ? readRememberedQuizDiscipline(key) : null })
  }, [key, state.key])

  const remember = useCallback(
    (value: string | null) => {
      if (!key) return
      writeRememberedQuizDiscipline(key, value)
      setState({ key, value })
    },
    [key],
  )

  return { remembered: state.key === key ? state.value : null, remember }
}
