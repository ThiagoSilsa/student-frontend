import { afterEach, describe, expect, it } from 'vitest'

import {
  isStaleQuizDiscipline,
  pickQuizDiscipline,
  quizDisciplineStorageKey,
  readRememberedQuizDiscipline,
  writeRememberedQuizDiscipline,
} from './quiz-discipline-memory.lib'
import { ALL_QUIZ_DISCIPLINES } from './quiz-list.lib'

// Types
import type { QuizDisciplineGroup } from '../types/quiz.types'

const GROUPS: QuizDisciplineGroup[] = [
  { disciplineId: 'd1', disciplineName: 'Português', quizzes: [] },
  { disciplineId: 'd2', disciplineName: 'Legislação', quizzes: [] },
]

afterEach(() => window.localStorage.clear())

describe('quizDisciplineStorageKey (regras de Quiz, §2.5)', () => {
  it('separa a lembrança por conta e por curso', () => {
    expect(quizDisciplineStorageKey('conta-1', 'curso-a')).toBe(
      'student.quiz.discipline.conta-1.curso-a',
    )
    expect(quizDisciplineStorageKey('conta-1', 'curso-b')).not.toBe(
      quizDisciplineStorageKey('conta-1', 'curso-a'),
    )
    expect(quizDisciplineStorageKey('conta-2', 'curso-a')).not.toBe(
      quizDisciplineStorageKey('conta-1', 'curso-a'),
    )
  })

  it('sem curso, usa a chave "sem curso" (§2.6)', () => {
    expect(quizDisciplineStorageKey('conta-1', null)).toBe('student.quiz.discipline.conta-1.none')
  })
})

describe('readRememberedQuizDiscipline / writeRememberedQuizDiscipline', () => {
  it('grava, lê e esquece a escolha', () => {
    const key = quizDisciplineStorageKey('conta-1', 'curso-a')

    expect(readRememberedQuizDiscipline(key)).toBeNull()
    writeRememberedQuizDiscipline(key, 'd2')
    expect(readRememberedQuizDiscipline(key)).toBe('d2')
    writeRememberedQuizDiscipline(key, ALL_QUIZ_DISCIPLINES)
    expect(readRememberedQuizDiscipline(key)).toBe('all')
    writeRememberedQuizDiscipline(key, null)
    expect(readRememberedQuizDiscipline(key)).toBeNull()
  })

  it('o valor vazio vale como sem lembrança', () => {
    window.localStorage.setItem('k', '  ')
    expect(readRememberedQuizDiscipline('k')).toBeNull()
  })
})

describe('pickQuizDiscipline (§2.4 e §2.5)', () => {
  it('o endereço manda quando a disciplina tem quiz', () => {
    expect(pickQuizDiscipline(GROUPS, 'd1', 'd2')).toBe('d1')
  })

  it('sem endereço, vale a lembrada', () => {
    expect(pickQuizDiscipline(GROUPS, undefined, 'd2')).toBe('d2')
  })

  it('o endereço sem quiz no curso dá lugar à lembrada', () => {
    expect(pickQuizDiscipline(GROUPS, 'd9', 'd2')).toBe('d2')
  })

  it('"Todos" lembrado, lembrança sem quiz ou nenhuma: "Todos"', () => {
    expect(pickQuizDiscipline(GROUPS, undefined, ALL_QUIZ_DISCIPLINES)).toBeUndefined()
    expect(pickQuizDiscipline(GROUPS, undefined, 'd9')).toBeUndefined()
    expect(pickQuizDiscipline(GROUPS, undefined, null)).toBeUndefined()
    expect(pickQuizDiscipline([], 'd1', 'd1')).toBeUndefined()
  })
})

describe('a lembrança de antes da D66 (§2.8)', () => {
  it('a disciplina do sistema lembrada não tem quiz entre as do edital: abre em Todos e é esquecida', () => {
    // Com curso, os grupos são as seções do edital; a lembrança antiga guarda a disciplina do sistema.
    const syllabusGroups: QuizDisciplineGroup[] = [
      { disciplineId: 'secao-pt', disciplineName: 'Língua Portuguesa', quizzes: [] },
    ]
    expect(pickQuizDiscipline(syllabusGroups, undefined, 'disciplina-do-sistema')).toBeUndefined()
    expect(isStaleQuizDiscipline(syllabusGroups, 'disciplina-do-sistema')).toBe(true)
    expect(isStaleQuizDiscipline(syllabusGroups, 'secao-pt')).toBe(false)
  })
})

describe('isStaleQuizDiscipline (§2.5)', () => {
  it('esquece só a disciplina que não tem mais quiz no curso', () => {
    expect(isStaleQuizDiscipline(GROUPS, 'd9')).toBe(true)
    expect(isStaleQuizDiscipline(GROUPS, 'd1')).toBe(false)
    expect(isStaleQuizDiscipline(GROUPS, ALL_QUIZ_DISCIPLINES)).toBe(false)
    expect(isStaleQuizDiscipline(GROUPS, null)).toBe(false)
  })
})
