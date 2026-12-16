import { beforeAll, describe, expect, it } from 'vitest'

import {
  brasiliaCivilDate,
  brasiliaWeekKey,
  brasiliaWeekStart,
} from '#/shared/lib/brasilia-week.lib'
import { buildDailyBatch } from '#/shared/lib/flashcard-review.lib'
import { studentActivitySchema } from '#/shared/schemas/student-activity.schema'
import type { MockExam, StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  buildDemoMockExams,
  parseStudyCatalog,
  readRawSeed,
} from '../demo-catalog/demo-catalog.lib'
import { buildDemoStudentHistory } from './demo-history.lib'

/** Quinta-feira, 17/12/2026, 15h UTC (meio da semana de 14/12). */
const NOW = new Date('2026-12-17T15:00:00Z')

let catalog: StudyCatalog
let mockExams: MockExam[]
let courseIds: string[]

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  mockExams = buildDemoMockExams(catalog)
  courseIds = catalog.courses
    .filter((course) => course.kind === 'contest')
    .map((course) => course.id)
})

function build(now = NOW) {
  return buildDemoStudentHistory({ catalog, mockExams, courseIds, now })
}

describe('buildDemoStudentHistory', () => {
  it('segue o contrato da atividade do aluno', () => {
    expect(studentActivitySchema.safeParse(build()).success).toBe(true)
  })

  it('é determinístico para o mesmo instante', () => {
    expect(build()).toEqual(build())
  })

  it('cobre quatro semanas e nunca passa do instante de referência', () => {
    const { questionAnswers } = build()
    const weeks = new Set(
      questionAnswers.map((answer) => brasiliaWeekKey(new Date(answer.answeredAt))),
    )

    expect(weeks.size).toBe(4)
    expect(questionAnswers.every((answer) => new Date(answer.answeredAt) <= NOW)).toBe(true)
  })

  it('acompanha o relógio: as datas andam com o instante', () => {
    const later = new Date(NOW.getTime() + 7 * 24 * 60 * 60 * 1000)
    const firstNow = build().questionAnswers[0].answeredAt
    const firstLater = build(later).questionAnswers[0].answeredAt

    expect(new Date(firstLater).getTime() - new Date(firstNow).getTime()).toBe(
      7 * 24 * 60 * 60 * 1000,
    )
  })

  it('tem erros na semana anterior, para o caderno de erros semanal (regras, §7.3)', () => {
    const lastWeekStart = brasiliaWeekStart(new Date(brasiliaWeekStart(NOW).getTime() - 1))
    const lastWeek = brasiliaWeekKey(lastWeekStart)
    const errors = build().questionAnswers.filter(
      (answer) => !answer.correct && brasiliaWeekKey(new Date(answer.answeredAt)) === lastWeek,
    )

    expect(errors.length).toBeGreaterThan(10)
  })

  it('varia a taxa de acerto entre as disciplinas', () => {
    const disciplineOf = new Map(catalog.topics.map((topic) => [topic.id, topic.disciplineId]))
    const questionTopic = new Map(
      catalog.questions.map((question) => [question.id, question.topicIds[0]]),
    )
    const totals = new Map<string, { correct: number; total: number }>()
    for (const answer of build().questionAnswers) {
      const discipline = disciplineOf.get(questionTopic.get(answer.questionId) ?? '') ?? ''
      const total = totals.get(discipline) ?? { correct: 0, total: 0 }
      totals.set(discipline, {
        correct: total.correct + (answer.correct ? 1 : 0),
        total: total.total + 1,
      })
    }
    const rates = [...totals.values()].filter((t) => t.total > 20).map((t) => t.correct / t.total)

    expect(Math.max(...rates) - Math.min(...rates)).toBeGreaterThan(0.15)
  })

  it('só responde questões dos cursos do aluno e marca o acerto pela alternativa', () => {
    const byId = new Map(catalog.questions.map((question) => [question.id, question]))

    for (const answer of build().questionAnswers) {
      const question = byId.get(answer.questionId)
      expect(question?.courseIds.some((id) => courseIds.includes(id))).toBe(true)
      expect(answer.correct).toBe(answer.choiceIndex === question?.correctIndex)
    }
  })

  it('entrega dois simulados, e a questão em branco não entra no histórico', () => {
    const history = build()
    const [attempt] = history.mockExamAttempts
    const blanks = attempt.answers.filter((answer) => answer.choiceIndex === null)
    const fromExam = history.questionAnswers.filter(
      (answer) => answer.origin === 'mock_exam' && answer.answeredAt === attempt.finishedAt,
    )

    expect(history.mockExamAttempts).toHaveLength(2)
    expect(fromExam).toHaveLength(attempt.answers.length - blanks.length)
  })

  it('tem quizzes respondidos e resumos revisados', () => {
    const history = build()

    expect(history.quizAnswers.length).toBeGreaterThan(50)
    expect(history.summaryReviews.length).toBeGreaterThan(5)
    expect(history.summaryReviews.every((review) => review.reviewed)).toBe(true)
  })

  it('revisou parte do baralho do curso ativo até ontem, com vencidos e novos hoje (regras de Flashcards, §7)', () => {
    const { flashcardReviews } = build()
    const today = brasiliaCivilDate(NOW)
    const deck = catalog.flashcards
      .filter((card) => card.courseIds.includes(courseIds[0]))
      .map((card) => card.id)
    const reviewed = new Set(flashcardReviews.map((review) => review.flashcardId))

    expect(reviewed.size).toBe(45)
    expect([...reviewed].every((id) => deck.includes(id))).toBe(true)
    expect(flashcardReviews.some((review) => !review.knew)).toBe(true)
    // Os quatro botões (regras de Flashcards, §3.5), com `knew` coerente.
    expect(new Set(flashcardReviews.map((review) => review.grade))).toEqual(
      new Set(['again', 'hard', 'good', 'easy']),
    )
    expect(flashcardReviews.every((review) => review.knew === (review.grade !== 'again'))).toBe(
      true,
    )
    // O passado fabricado segue a regra dos minutos (§3.12): o card errado volta na mesma noite.
    expect(flashcardReviews.every((review) => review.learningSteps)).toBe(true)
    const byCardAndDay = new Map<string, number>()
    for (const review of flashcardReviews) {
      const key = `${review.flashcardId}:${brasiliaCivilDate(new Date(review.reviewedAt))}`
      byCardAndDay.set(key, (byCardAndDay.get(key) ?? 0) + 1)
    }
    expect([...byCardAndDay.values()].some((count) => count > 1)).toBe(true)
    expect(Math.max(...byCardAndDay.values())).toBeLessThanOrEqual(4)
    expect(new Set(flashcardReviews.map((review) => review.id)).size).toBe(flashcardReviews.length)
    expect(
      flashcardReviews.every((review) => brasiliaCivilDate(new Date(review.reviewedAt)) < today),
    ).toBe(true)

    const batch = buildDailyBatch({ deck, reviews: flashcardReviews, now: NOW, perDay: 20 })
    expect(batch.reviewedToday).toBe(0)
    expect(batch.cardIds.some((id) => reviewed.has(id))).toBe(true)
    expect(batch.cardIds.some((id) => !reviewed.has(id))).toBe(true)
    expect(batch.dueCount + batch.newCount).toBe(batch.cardIds.length)
    expect(batch.newCount).toBe(20)
  })
})
