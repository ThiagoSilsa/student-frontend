import { describe, expect, it } from 'vitest'

import type { MockExamDraft } from '#/shared/types/student-activity.types'
import type { Question } from '#/shared/types/study-catalog.types'

import { finishDraft, splitExpiredDrafts } from './demo-mock-exam-drafts.lib'

const Q1 = '00000000-0000-4000-8000-000000000001'
const Q2 = '00000000-0000-4000-8000-000000000002'
const Q3 = '00000000-0000-4000-8000-000000000003'
const COURSE = '00000000-0000-4000-8000-0000000000c1'

const DRAFT: MockExamDraft = {
  id: '00000000-0000-4000-8000-0000000000d1',
  mockExamId: '00000000-0000-4000-8000-0000000000e1',
  courseId: COURSE,
  startedAt: '2026-12-14T13:00:00.000Z',
  expiresAt: '2026-12-14T14:30:00.000Z',
  choices: [
    { questionId: Q1, choiceIndex: null },
    { questionId: Q2, choiceIndex: null },
    { questionId: Q3, choiceIndex: null },
  ],
}

function question(id: string, correctIndex: number): Question {
  return {
    id,
    code: 1,
    topicIds: ['00000000-0000-4000-8000-0000000000a1'],
    subtopicIds: [],
    origin: 'original',
    board: null,
    year: null,
    organization: null,
    position: null,
    format: 'Conceito',
    difficulty: 'easy',
    statement: 'Enunciado',
    alternatives: ['a', 'b', 'c', 'd', 'e'],
    correctIndex,
    comment: 'Comentário',
    article: '',
    excerpts: [],
    courseIds: [COURSE],
    version: 1,
  }
}

describe('finishDraft', () => {
  it('grava a tentativa e só as marcadas no histórico, no instante da entrega', () => {
    const draft: MockExamDraft = {
      ...DRAFT,
      choices: [
        { questionId: Q1, choiceIndex: 1 },
        { questionId: Q2, choiceIndex: null },
        { questionId: Q3, choiceIndex: 0 },
      ],
    }
    const { attempt, answers } = finishDraft({
      draft,
      questions: [question(Q1, 1), question(Q2, 2), question(Q3, 3)],
      finishedAt: '2026-12-14T14:00:00.000Z',
      timedOut: true,
    })

    expect(attempt).toMatchObject({ id: draft.id, correctCount: 1, timedOut: true })
    expect(attempt.answers).toEqual(draft.choices)
    expect(answers.map((answer) => [answer.questionId, answer.correct, answer.origin])).toEqual([
      [Q1, true, 'mock_exam'],
      [Q3, false, 'mock_exam'],
    ])
    expect(answers.every((answer) => answer.answeredAt === '2026-12-14T14:00:00.000Z')).toBe(true)
  })
})

describe('splitExpiredDrafts', () => {
  it('separa os vencidos (prazo até agora) dos em andamento', () => {
    const base = DRAFT
    const late = { ...base, expiresAt: '2026-12-14T14:00:00.000Z' }
    const open = {
      ...base,
      id: '00000000-0000-4000-8000-0000000000d2',
      expiresAt: '2026-12-14T14:00:00.001Z',
    }
    const { expired, active } = splitExpiredDrafts(
      [late, open],
      new Date('2026-12-14T14:00:00.000Z'),
    )
    expect(expired).toEqual([late])
    expect(active).toEqual([open])
  })
})
