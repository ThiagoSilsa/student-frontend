import { describe, expect, it } from 'vitest'

import type { MockExam } from '#/shared/types/study-catalog.types'

import { applyChoices, startDraft } from './mock-exams-mock.lib'

const Q1 = '00000000-0000-4000-8000-000000000001'
const Q2 = '00000000-0000-4000-8000-000000000002'
const Q3 = '00000000-0000-4000-8000-000000000003'
const EXAM: MockExam = {
  id: '00000000-0000-4000-8000-0000000000e1',
  courseId: '00000000-0000-4000-8000-0000000000c1',
  name: 'Simulado 1',
  questionIds: [Q1, Q2, Q3],
  durationMinutes: 90,
}

describe('startDraft', () => {
  it('começa com tudo em branco e o prazo da duração', () => {
    const draft = startDraft({
      exam: EXAM,
      id: '00000000-0000-4000-8000-0000000000d1',
      now: new Date('2026-12-14T13:00:00.000Z'),
    })
    expect(draft.expiresAt).toBe('2026-12-14T14:30:00.000Z')
    expect(draft.choices).toEqual([
      { questionId: Q1, choiceIndex: null },
      { questionId: Q2, choiceIndex: null },
      { questionId: Q3, choiceIndex: null },
    ])
  })
})

describe('applyChoices', () => {
  it('troca só as questões da prova, na ordem dela, e desmarca com nulo', () => {
    const current = [
      { questionId: Q1, choiceIndex: 2 },
      { questionId: Q2, choiceIndex: null },
    ]
    expect(
      applyChoices(current, [
        { questionId: Q2, choiceIndex: 0 },
        { questionId: Q1, choiceIndex: null },
        { questionId: Q3, choiceIndex: 1 },
      ]),
    ).toEqual([
      { questionId: Q1, choiceIndex: null },
      { questionId: Q2, choiceIndex: 0 },
    ])
  })
})
