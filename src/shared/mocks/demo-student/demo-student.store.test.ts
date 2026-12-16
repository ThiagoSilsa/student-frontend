import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { stubMemoryStorage, stubUnavailableStorage } from '../storage.test-support'
import {
  DEMO_STUDENT_STORAGE_KEY,
  EMPTY_DEMO_ACTIVITY,
  emptyDemoCommunity,
  readDemoStudentState,
  restoreDemoStudentState,
  updateDemoStudentState,
  writeDemoStudentState,
} from './demo-student.store'
import type { DemoStudentState } from './demo-student.store'

const COURSE_A = '47bdfb74-2bd0-579f-a75c-b327f12ff762'
const COURSE_B = 'f6f2c339-205e-5a8e-8055-f4b9ef9333ea'

function initial(): DemoStudentState {
  return {
    version: 1,
    courseIds: [COURSE_A],
    activeCourseId: COURSE_A,
    activity: EMPTY_DEMO_ACTIVITY,
    community: emptyDemoCommunity(),
    notebooks: [],
    notebookResets: [],
    mockExamDrafts: [],
    profile: { name: null },
    preferences: { dailyGoal: 20, flashcardsPerDay: 20 },
    subscription: { canceledAt: null, startedOn: null },
  }
}

beforeEach(() => {
  restoreDemoStudentState()
})

afterEach(() => {
  restoreDemoStudentState()
})

describe('demo-student.store', () => {
  it('lê o estado guardado antes da parte coletiva, com ela vazia (ADR 0002, adendo de Questões)', () => {
    const storage = stubMemoryStorage('localStorage')
    const { community: _community, ...before } = initial()
    storage.setItem(DEMO_STUDENT_STORAGE_KEY, JSON.stringify(before))

    expect(readDemoStudentState(() => ({ ...initial(), courseIds: [] }))).toEqual(initial())
  })

  it('lê o estado guardado antes da F7, com perfil, preferências e assinatura no padrão (ADR 0006, decisão 6)', () => {
    const storage = stubMemoryStorage('localStorage')
    const {
      profile: _profile,
      preferences: _preferences,
      subscription: _sub,
      ...before
    } = initial()
    storage.setItem(DEMO_STUDENT_STORAGE_KEY, JSON.stringify(before))

    expect(readDemoStudentState(() => ({ ...initial(), courseIds: [] }))).toEqual(initial())
  })

  it('lê as revisões de flashcard de antes dos quatro botões e dos passos em minutos, com o botão nulo e a regra antiga (regras de Flashcards, §3.8 e §3.11)', () => {
    const storage = stubMemoryStorage('localStorage')
    const review = {
      id: '00000000-0000-4000-8000-000000000001',
      flashcardId: '00000000-0000-4000-8000-000000000002',
      knew: true,
      reviewedAt: '2026-12-14T12:00:00.000Z',
    }
    const before = initial()
    storage.setItem(
      DEMO_STUDENT_STORAGE_KEY,
      JSON.stringify({ ...before, activity: { ...before.activity, flashcardReviews: [review] } }),
    )

    const state = readDemoStudentState(() => ({ ...initial(), courseIds: [] }))
    expect(state.version).toBe(1)
    expect(state.courseIds).toEqual([COURSE_A])
    expect(state.activity.flashcardReviews).toEqual([
      { ...review, grade: null, learningSteps: false },
    ])
  })

  it('lê a revisão de antes da D43, com o botão, na regra antiga (regras de Flashcards, §3.11)', () => {
    const storage = stubMemoryStorage('localStorage')
    const review = {
      id: '00000000-0000-4000-8000-000000000001',
      flashcardId: '00000000-0000-4000-8000-000000000002',
      knew: false,
      grade: 'again',
      reviewedAt: '2026-12-14T12:00:00.000Z',
    }
    const before = initial()
    storage.setItem(
      DEMO_STUDENT_STORAGE_KEY,
      JSON.stringify({ ...before, activity: { ...before.activity, flashcardReviews: [review] } }),
    )

    const state = readDemoStudentState(() => ({ ...initial(), courseIds: [] }))
    expect(state.activity.flashcardReviews).toEqual([{ ...review, learningSteps: false }])
  })

  it('lê o caderno por filtro de antes da D36, com um valor por filtro, como listas (regras de Cadernos, §3.1)', () => {
    const storage = stubMemoryStorage('localStorage')
    const notebook = {
      id: '00000000-0000-4000-8000-000000000003',
      name: 'Difíceis',
      source: 'filters',
      courseId: COURSE_A,
      filters: { difficulty: 'hard', topicId: '00000000-0000-4000-8000-000000000004' },
      questionIds: [],
      createdAt: '2026-12-14T12:00:00.000Z',
      updatedAt: '2026-12-14T12:00:00.000Z',
    }
    storage.setItem(
      DEMO_STUDENT_STORAGE_KEY,
      JSON.stringify({ ...initial(), notebooks: [notebook] }),
    )

    const state = readDemoStudentState(() => ({ ...initial(), courseIds: [] }))
    expect(state.courseIds).toEqual([COURSE_A])
    expect(state.notebooks[0].filters).toEqual({
      topicIds: ['00000000-0000-4000-8000-000000000004'],
      difficulties: ['hard'],
    })
  })

  it('descarta preferência fora dos limites', () => {
    const storage = stubMemoryStorage('localStorage')
    storage.setItem(
      DEMO_STUDENT_STORAGE_KEY,
      JSON.stringify({ ...initial(), preferences: { dailyGoal: 1, flashcardsPerDay: 20 } }),
    )

    expect(readDemoStudentState(() => ({ ...initial(), courseIds: [] })).courseIds).toEqual([])
  })

  it('devolve uma parte coletiva nova a cada chamada', () => {
    const first = emptyDemoCommunity()
    first.comments.push({} as never)

    expect(emptyDemoCommunity().comments).toEqual([])
  })

  it('começa do estado inicial quando nada foi guardado', () => {
    stubMemoryStorage('localStorage')

    expect(readDemoStudentState(initial)).toEqual(initial())
  })

  it('grava no navegador e lê de volta depois de recarregar (regras, §7.4)', () => {
    const storage = stubMemoryStorage('localStorage')
    const next = { ...initial(), courseIds: [COURSE_A, COURSE_B], activeCourseId: COURSE_B }

    writeDemoStudentState(next)
    expect(storage.setItem).toHaveBeenCalledWith(DEMO_STUDENT_STORAGE_KEY, JSON.stringify(next))

    // Recarregar: a cópia em memória some, o navegador continua.
    const saved = storage.getItem(DEMO_STUDENT_STORAGE_KEY)
    restoreDemoStudentState()
    storage.setItem(DEMO_STUDENT_STORAGE_KEY, saved ?? '')
    expect(readDemoStudentState(initial)).toEqual(next)
  })

  it('descarta formato de outra versão ou inválido', () => {
    const storage = stubMemoryStorage('localStorage')
    storage.setItem(DEMO_STUDENT_STORAGE_KEY, JSON.stringify({ ...initial(), version: 0 }))
    expect(readDemoStudentState(initial)).toEqual(initial())

    restoreDemoStudentState()
    storage.setItem(DEMO_STUDENT_STORAGE_KEY, '{não é json')
    expect(readDemoStudentState(initial)).toEqual(initial())
  })

  it('aplica a mudança e grava numa operação só', () => {
    stubMemoryStorage('localStorage')

    const next = updateDemoStudentState(initial, (state) => ({ ...state, activeCourseId: null }))

    expect(next.activeCourseId).toBeNull()
    expect(readDemoStudentState(initial).activeCourseId).toBeNull()
  })

  it('restaurar apaga o que a sessão escreveu', () => {
    const storage = stubMemoryStorage('localStorage')
    writeDemoStudentState({ ...initial(), courseIds: [] })

    restoreDemoStudentState()

    expect(storage.removeItem).toHaveBeenCalledWith(DEMO_STUDENT_STORAGE_KEY)
    expect(readDemoStudentState(initial)).toEqual(initial())
  })

  it('segue em memória sem armazenamento no navegador', () => {
    stubUnavailableStorage('localStorage')

    updateDemoStudentState(initial, (state) => ({ ...state, courseIds: [COURSE_B] }))

    expect(readDemoStudentState(initial).courseIds).toEqual([COURSE_B])
  })
})
