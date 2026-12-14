// React
import { useCallback, useState } from 'react'

// Lib
import {
  INITIAL_SOLVE_STATE,
  cutAlternative,
  markAnswered,
  selectAlternative,
} from '../lib/question-solver.lib'

// Types
import type { QuestionSolveState, SolvedAnswer } from '../lib/question-solver.lib'

/**
 * O que o aluno fez em cada questão nesta visita (regras de Questões, §4.3 a
 * §4.5 e §4.7): trocar de questão não perde nada, e sair da página esquece
 * tudo.
 *
 * @returns O estado de uma questão e as ações sobre ele.
 */
export function useQuestionSolver() {
  const [states, setStates] = useState<ReadonlyMap<string, QuestionSolveState>>(() => new Map())

  const update = useCallback(
    (questionId: string, change: (state: QuestionSolveState) => QuestionSolveState) => {
      setStates((current) => {
        const before = current.get(questionId) ?? INITIAL_SOLVE_STATE
        const after = change(before)
        if (after === before) return current
        return new Map(current).set(questionId, after)
      })
    },
    [],
  )

  const stateOf = useCallback(
    (questionId: string) => states.get(questionId) ?? INITIAL_SOLVE_STATE,
    [states],
  )

  const select = useCallback(
    (questionId: string, index: number, count: number) =>
      update(questionId, (state) => selectAlternative(state, index, count)),
    [update],
  )

  const cut = useCallback(
    (questionId: string, index: number, count: number) =>
      update(questionId, (state) => cutAlternative(state, index, count)),
    [update],
  )

  const answered = useCallback(
    (questionId: string, answer: SolvedAnswer) =>
      update(questionId, (state) => markAnswered(state, answer)),
    [update],
  )

  return { stateOf, select, cut, answered }
}
