import { describe, expect, it } from 'vitest'

import { ALL_QUIZ_DISCIPLINES, selectQuizDiscipline } from './quiz-list.lib'

// Types
import type { QuizDisciplineGroup, QuizListItem } from '../types/quiz.types'

const quiz = (id: string): QuizListItem => ({
  id,
  kind: 'choice',
  name: `Quiz ${id}`,
  title: 'Pergunta',
  about: 'Tema',
  stats: { itemCount: 10, seen: 0, mastered: 0, pendingErrors: 0, answers: 0 },
})

const GROUPS: QuizDisciplineGroup[] = [
  { disciplineId: 'd1', disciplineName: 'Português', quizzes: [quiz('q1'), quiz('q2')] },
  { disciplineId: 'd2', disciplineName: 'Legislação', quizzes: [quiz('q3')] },
]

describe('selectQuizDiscipline (regras de Quiz, §2.4)', () => {
  it('sem escolha, "Todos" mostra todos os grupos', () => {
    const selection = selectQuizDiscipline(GROUPS, undefined)
    expect(selection.selected).toBe(ALL_QUIZ_DISCIPLINES)
    expect(selection.groups.map((group) => group.disciplineId)).toEqual(['d1', 'd2'])
  })

  it('a disciplina escolhida mostra só os quizzes dela', () => {
    const selection = selectQuizDiscipline(GROUPS, 'd2')
    expect(selection.selected).toBe('d2')
    expect(selection.groups).toEqual([GROUPS[1]])
  })

  it('uma disciplina sem quiz no curso dá lugar a "Todos"', () => {
    const selection = selectQuizDiscipline(GROUPS, 'd9')
    expect(selection.selected).toBe(ALL_QUIZ_DISCIPLINES)
    expect(selection.groups).toHaveLength(2)
  })

  it('as opções são "Todos" e as disciplinas, com o número de quizzes', () => {
    expect(selectQuizDiscipline(GROUPS, undefined).options).toEqual([
      { id: ALL_QUIZ_DISCIPLINES, name: null, count: 3 },
      { id: 'd1', name: 'Português', count: 2 },
      { id: 'd2', name: 'Legislação', count: 1 },
    ])
  })

  it('curso sem quiz só tem "Todos", com zero', () => {
    expect(selectQuizDiscipline([], 'd1')).toEqual({
      selected: ALL_QUIZ_DISCIPLINES,
      groups: [],
      options: [{ id: ALL_QUIZ_DISCIPLINES, name: null, count: 0 }],
    })
  })
})
