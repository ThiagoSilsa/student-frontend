import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'

import { useQuizDisciplineMemory } from './use-quiz-discipline-memory'

vi.mock('#/app/providers/auth-provider', () => ({
  useAuth: () => ({ user: { id: 'conta-demo' } }),
}))

afterEach(() => window.localStorage.clear())

/** O curso de partida, num tipo que aceita a troca por nulo. */
const START: { course: string | null } = { course: 'curso-a' }

describe('useQuizDisciplineMemory (regras de Quiz, §2.5)', () => {
  it('lembra a escolha por curso e relê a do outro curso ao trocar', () => {
    const { result, rerender } = renderHook(
      ({ course }: { course: string | null }) => useQuizDisciplineMemory(course),
      { initialProps: START },
    )

    expect(result.current.remembered).toBeNull()
    act(() => result.current.remember('d1'))
    expect(result.current.remembered).toBe('d1')

    rerender({ course: 'curso-b' })
    expect(result.current.remembered).toBeNull()
    act(() => result.current.remember('all'))

    rerender({ course: 'curso-a' })
    expect(result.current.remembered).toBe('d1')
  })

  it('esquece com nulo, e sem curso lembra na chave "sem curso" (§2.6)', () => {
    const { result, rerender } = renderHook(
      ({ course }: { course: string | null }) => useQuizDisciplineMemory(course),
      { initialProps: START },
    )
    act(() => result.current.remember('d1'))
    act(() => result.current.remember(null))
    expect(result.current.remembered).toBeNull()
    expect(window.localStorage.length).toBe(0)

    rerender({ course: null })
    expect(result.current.remembered).toBeNull()
    act(() => result.current.remember('d2'))
    expect(window.localStorage.getItem('student.quiz.discipline.conta-demo.none')).toBe('d2')

    rerender({ course: 'curso-a' })
    expect(result.current.remembered).toBeNull()
    rerender({ course: null })
    expect(result.current.remembered).toBe('d2')
  })
})
