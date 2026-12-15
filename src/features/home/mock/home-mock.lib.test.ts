import { beforeAll, describe, expect, it } from 'vitest'

import {
  buildDemoMockExams,
  buildDemoStudentHistory,
  parseStudyCatalog,
  readRawSeed,
} from '#/shared/mocks/demo-world'
import { homeSummarySchema } from '../schemas/home.schema'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { MockExam, StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  DAILY_GOAL_TARGET,
  buildErrorNotebook,
  buildHomeSummary,
  computeStreak,
  countAnsweredOn,
  findContinueStudying,
  findNextMockExam,
  rankStudent,
} from './home-mock.lib'

/** Quinta, 17/12/2026, 12h de Brasília. A semana começa na segunda, 14/12. */
const NOW = new Date('2026-12-17T15:00:00Z')

let catalog: StudyCatalog
let mockExams: MockExam[]
let angra: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  mockExams = buildDemoMockExams(catalog)
  angra = catalog.courses[0].id
})

let sequence = 0
function answer(at: string, overrides: Partial<QuestionAnswer> = {}): QuestionAnswer {
  sequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    questionId: catalog.questions[0].id,
    choiceIndex: 0,
    correct: true,
    answeredAt: at,
    origin: 'questions',
    notebookId: null,
    ...overrides,
  }
}

describe('countAnsweredOn', () => {
  it('conta pelo dia de Brasília, e não pelo UTC (regras do Início, §3.1)', () => {
    // 02h30 UTC do dia 17 ainda é 16/12 em Brasília.
    const answers = [answer('2026-12-17T02:30:00Z'), answer('2026-12-17T12:00:00Z')]
    expect(countAnsweredOn(answers, '2026-12-17')).toBe(1)
    expect(countAnsweredOn(answers, '2026-12-16')).toBe(1)
  })
})

describe('computeStreak', () => {
  const days = (streak: { lastDays: { days: number }[] }) => streak.lastDays.map((day) => day.days)

  it('conta os dias seguidos até hoje (§3.2)', () => {
    const answers = ['15', '16', '17'].map((day) => answer(`2026-12-${day}T22:00:00Z`))
    const streak = computeStreak(answers, '2026-12-17')

    expect(streak).toMatchObject({ days: 3, studiedToday: true })
    expect(days(streak)).toEqual([0, 0, 0, 0, 1, 2, 3])
  })

  it('sem resposta hoje, conta até ontem e avisa', () => {
    const answers = ['15', '16'].map((day) => answer(`2026-12-${day}T22:00:00Z`))
    const streak = computeStreak(answers, '2026-12-17')

    expect(streak).toMatchObject({ days: 2, studiedToday: false })
    expect(days(streak)).toEqual([0, 0, 0, 0, 1, 2, 0])
  })

  it('zera com um dia sem resposta', () => {
    const answers = [answer('2026-12-14T22:00:00Z')]
    expect(computeStreak(answers, '2026-12-17')).toMatchObject({ days: 0, studiedToday: false })
  })

  it('traz os últimos 7 dias, de 6 dias atrás até hoje (§3.3)', () => {
    const streak = computeStreak([], '2026-12-17')

    expect(streak.lastDays.map((day) => day.date)).toEqual([
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
    ])
  })

  it('cada dia conta a sequência que vinha de antes da janela, e recomeça depois de um furo', () => {
    // 01 a 13 seguidos, furo no dia 14, e 15 a 17 de novo.
    const answers = [
      ...Array.from({ length: 13 }, (_, index) =>
        answer(`2026-12-${String(index + 1).padStart(2, '0')}T22:00:00Z`),
      ),
      ...['15', '16', '17'].map((day) => answer(`2026-12-${day}T22:00:00Z`)),
    ]

    expect(days(computeStreak(answers, '2026-12-17'))).toEqual([11, 12, 13, 0, 1, 2, 3])
  })
})

describe('findContinueStudying', () => {
  it('usa a resposta mais recente do curso fora de simulado (§4)', () => {
    const inAngra = catalog.questions.filter((question) => question.courseIds.includes(angra))
    const [first, second] = inAngra
    const answers = [
      answer('2026-12-16T22:00:00Z', { questionId: first.id }),
      answer('2026-12-17T10:00:00Z', { questionId: second.id }),
      answer('2026-12-17T14:00:00Z', { questionId: first.id, origin: 'mock_exam' }),
    ]

    const found = findContinueStudying(catalog, answers, angra)

    expect(found?.topicId).toBe(second.topicIds[0])
    expect(found?.answeredAt).toBe('2026-12-17T10:00:00Z')
  })

  it('com a questão em vários assuntos, abre o principal (§4)', () => {
    const multi = catalog.questions.find((question) => question.code === 100032)

    const found = findContinueStudying(
      catalog,
      [answer('2026-12-17T10:00:00Z', { questionId: multi?.id })],
      angra,
    )

    expect(found?.topicId).toBe(multi?.topicIds[0])
  })

  it('dá nulo sem resposta no curso', () => {
    expect(findContinueStudying(catalog, [], angra)).toBeNull()
  })
})

describe('buildErrorNotebook', () => {
  it('conta as questões erradas sem repetir, na semana passada e na atual (§6)', () => {
    const [q1, q2] = catalog.questions
    const answers = [
      answer('2026-12-08T22:00:00Z', { questionId: q1.id, correct: false }),
      answer('2026-12-09T22:00:00Z', { questionId: q1.id, correct: false }),
      answer('2026-12-10T22:00:00Z', { questionId: q2.id, correct: false }),
      answer('2026-12-11T22:00:00Z', { questionId: q2.id, correct: true }),
      answer('2026-12-15T22:00:00Z', { questionId: q1.id, correct: false }),
    ]

    expect(buildErrorNotebook(answers, NOW)).toEqual({
      lastWeekStart: '2026-12-07',
      lastWeekEnd: '2026-12-13',
      lastWeekQuestions: 2,
      currentWeekQuestions: 1,
    })
  })
})

describe('rankStudent', () => {
  it('ordena por acertos e desempata pela taxa (§7)', () => {
    const crowd = [
      { correct: 30, answered: 40 },
      { correct: 20, answered: 25 },
      { correct: 20, answered: 40 },
      { correct: 5, answered: 10 },
    ]
    expect(rankStudent(crowd, { correct: 20, answered: 30 })).toEqual({
      position: 3,
      total: 5,
      correct: 20,
      answered: 30,
      gapToNext: 1,
    })
  })

  it('não tem quem alcançar em primeiro', () => {
    expect(rankStudent([{ correct: 3, answered: 9 }], { correct: 9, answered: 10 }).gapToNext).toBe(
      null,
    )
  })

  it('diz quantos acertos faltam para a posição de cima', () => {
    expect(
      rankStudent([{ correct: 18, answered: 20 }], { correct: 11, answered: 20 }).gapToNext,
    ).toBe(7)
  })
})

describe('findNextMockExam', () => {
  it('aponta o primeiro simulado do curso que o aluno não fez (§8)', () => {
    const [first, second] = mockExams.filter((exam) => exam.courseId === angra)
    const attempt = {
      id: '00000000-0000-4000-8000-000000000001',
      mockExamId: first.id,
      courseId: angra,
      startedAt: '2026-12-12T13:00:00Z',
      finishedAt: '2026-12-12T15:00:00Z',
      answers: [{ questionId: first.questionIds[0], choiceIndex: 0 }],
      correctCount: 1,
      timedOut: false,
    }

    expect(findNextMockExam(mockExams, { mockExamAttempts: [attempt] }, angra)).toMatchObject({
      status: 'pending',
      id: second.id,
    })
    expect(
      findNextMockExam(
        mockExams,
        { mockExamAttempts: [attempt, { ...attempt, mockExamId: second.id }] },
        angra,
      ),
    ).toMatchObject({ status: 'all-done', correct: 1, total: 1 })
  })

  it('diz que não há simulado num curso sem simulado', () => {
    expect(findNextMockExam([], { mockExamAttempts: [] }, angra)).toEqual({ status: 'none' })
  })
})

describe('buildHomeSummary', () => {
  it('monta o Início do aluno demo dentro do contrato', () => {
    const activity = buildDemoStudentHistory({
      catalog,
      mockExams,
      courseIds: [angra],
      now: NOW,
    })
    const summary = buildHomeSummary({
      catalog,
      mockExams,
      activity,
      crowdScores: [{ studentId: angra, name: 'Turma', correct: 1, answered: 2 }],
      courseId: angra,
      now: NOW,
    })

    expect(homeSummarySchema.parse(summary)).toEqual(summary)
    expect(summary.today).toBe('2026-12-17')
    expect(summary.dailyGoal.target).toBe(DAILY_GOAL_TARGET)
    expect(summary.errorNotebook.lastWeekQuestions).toBeGreaterThan(0)
    // Regras de Flashcards, §4.5: os vencidos sem teto, mais 20 novos.
    const { flashcards } = summary
    expect(flashcards).toMatchObject({ newToday: 20, reviewedToday: 0, deckSize: 143 })
    expect(flashcards.reviewToday).toBeGreaterThan(0)
    expect(flashcards.dueToday).toBe(flashcards.reviewToday + flashcards.newToday)
  })

  it('o lote do dia desce a cada card revisado hoje (§5.1)', () => {
    const deck = catalog.flashcards.filter((card) => card.courseIds.includes(angra))
    const activity = {
      ...buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW }),
      flashcardReviews: deck.slice(0, 19).map((card, index) => ({
        id: card.id,
        flashcardId: card.id,
        knew: index % 2 === 0,
        grade: null,
        learningSteps: false,
        reviewedAt: NOW.toISOString(),
      })),
    }
    const input = { catalog, mockExams, crowdScores: [], courseId: angra, now: NOW }

    // Regras de Flashcards, §4.5: 19 novos vistos hoje, de 20; nenhum vencido. Os 9 "não
    // sabia" voltam em 15 minutos (§3.12) e ainda não venceram.
    expect(buildHomeSummary({ ...input, activity }).flashcards).toEqual({
      dueToday: 1,
      reviewToday: 0,
      newToday: 1,
      reviewedToday: 19,
      returningCount: 9,
      nextReturnAt: '2026-12-17T15:15:00.000Z',
      deckSize: 143,
    })
    const done = {
      ...activity,
      flashcardReviews: [
        ...activity.flashcardReviews,
        {
          id: deck[19].id,
          flashcardId: deck[19].id,
          knew: true,
          grade: 'good' as const,
          learningSteps: true,
          reviewedAt: NOW.toISOString(),
        },
      ],
    }
    expect(buildHomeSummary({ ...input, activity: done }).flashcards.dueToday).toBe(0)
  })

  it('o lote conta o dia do relógio real, o mesmo da página de Flashcards (§5.1)', () => {
    const deck = catalog.flashcards.filter((card) => card.courseIds.includes(angra))
    // A demonstração abriu no dia 17; a revisão foi feita já no dia 18.
    const nextDay = new Date('2026-12-18T03:30:00Z')
    const activity = {
      ...buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW }),
      flashcardReviews: [
        {
          id: deck[0].id,
          flashcardId: deck[0].id,
          knew: true,
          grade: null,
          learningSteps: false,
          reviewedAt: nextDay.toISOString(),
        },
      ],
    }
    const input = { catalog, mockExams, crowdScores: [], courseId: angra, now: NOW, activity }

    expect(buildHomeSummary(input).flashcards.reviewedToday).toBe(0)
    expect(buildHomeSummary({ ...input, flashcardsNow: nextDay }).flashcards.reviewedToday).toBe(1)
  })

  it('a meta e o lote seguem as preferências do aluno (ADR 0006, decisão 1)', () => {
    const activity = buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW })
    const summary = buildHomeSummary({
      catalog,
      mockExams,
      activity,
      crowdScores: [],
      courseId: angra,
      now: NOW,
      preferences: { dailyGoal: 35, flashcardsPerDay: 8 },
    })

    expect(summary.dailyGoal.target).toBe(35)
    // O limite é só dos novos (regras de Flashcards, §4.5).
    expect(summary.flashcards.newToday).toBe(8)
    expect(summary.flashcards.dueToday).toBe(summary.flashcards.reviewToday + 8)
  })

  it('a parcial do ranking conta a resposta dada depois do carregamento (§7.1)', () => {
    const question = catalog.questions.find((item) => item.courseIds.includes(angra))
    if (!question) throw new Error('questão de Angra ausente')
    const later = new Date(NOW.getTime() + 60 * 60 * 1000)
    const activity = {
      ...buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW }),
      questionAnswers: [
        {
          id: question.id,
          questionId: question.id,
          choiceIndex: question.correctIndex,
          correct: true,
          answeredAt: later.toISOString(),
          origin: 'questions' as const,
          notebookId: null,
        },
      ],
    }
    const input = { catalog, mockExams, crowdScores: [], courseId: angra, now: NOW, activity }

    expect(buildHomeSummary(input).ranking.correct).toBe(0)
    expect(buildHomeSummary({ ...input, rankingNow: later }).ranking.correct).toBe(1)
  })
})
