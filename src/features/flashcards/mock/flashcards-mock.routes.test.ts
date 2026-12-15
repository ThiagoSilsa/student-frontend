import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { clearAuthSession, setAuthSession } from '#/shared/lib/auth-storage'
import {
  demoUserFromAccount,
  findDemoAccountByEmail,
  resetMockRoutes,
  resolveMockResponse,
} from '#/shared/mocks'
import {
  buildDemoWorld,
  parseStudyCatalog,
  readDemoActivity,
  readRawSeed,
  restoreDemoStudentState,
  setDemoWorld,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'
import { stubMemoryStorage } from '#/shared/mocks/storage.test-support'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  flashcardDeckSchema,
  flashcardSessionSchema,
  reviewFlashcardResultSchema,
} from '../schemas/flashcards.schema'
import { registerFlashcardsMockRoutes } from './flashcards-mock.routes'

let catalog: StudyCatalog
let angra: string
let freeCourse: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  angra = catalog.courses.find((course) => course.kind === 'contest')?.id ?? ''
  freeCourse = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date()))
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo do aluno ausente')
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
  resetMockRoutes()
  registerFlashcardsMockRoutes()
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
  clearAuthSession()
  resetMockRoutes()
})

async function call(endpoint: string, method = 'GET', body?: unknown) {
  const response = resolveMockResponse({ endpoint, method, body })
  const text = await response.text()
  return { status: response.status, body: text ? (JSON.parse(text) as unknown) : null }
}

describe('GET /flashcards (regras de Flashcards, §2 e §4)', () => {
  it('devolve o baralho do curso, com o lote do dia e o histórico fabricado', async () => {
    const { status, body } = await call(`/flashcards?courseId=${angra}`)
    expect(status).toBe(200)
    const deck = flashcardDeckSchema.parse(body)
    expect(deck.counts.total).toBe(143)
    expect(deck.counts.new).toBeLessThan(143)
    // §4.5: os vencidos do histórico fabricado, sem teto, mais 20 novos.
    expect(deck.newToday).toBe(20)
    expect(deck.reviewToday).toBeGreaterThan(0)
    expect(deck.remainingToday).toBe(deck.reviewToday + deck.newToday)
  })

  it('recusa curso inválido, desconhecido ou de fora; curso sem card dá baralho vazio', async () => {
    expect((await call('/flashcards?courseId=abc')).status).toBe(400)
    expect((await call('/flashcards?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(
      404,
    )
    expect((await call(`/flashcards?courseId=${freeCourse}`)).status).toBe(422)
    updateDemoStudent((state) => ({ ...state, courseIds: [...state.courseIds, freeCourse] }))
    const empty = flashcardDeckSchema.parse((await call(`/flashcards?courseId=${freeCourse}`)).body)
    expect(empty.counts.total).toBe(0)
  })
})

describe('sem curso (§2.5, D57)', () => {
  it('o baralho, o lote e a sessão saem de todos os cards do catálogo', async () => {
    const { status, body } = await call('/flashcards')
    const deck = flashcardDeckSchema.parse(body)
    const inSomeCourse = catalog.flashcards.filter((card) => card.courseIds.length > 0)

    expect(status).toBe(200)
    expect(deck.courseId).toBeNull()
    expect(deck.counts.total).toBe(inSomeCourse.length)
    const session = flashcardSessionSchema.parse(
      (await call('/flashcards/session?mode=today')).body,
    )
    expect(session.cards).toHaveLength(deck.remainingToday)
  })

  it('o aluno sem curso revisa qualquer card do catálogo', async () => {
    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    // Um card que nenhum curso do aluno tem mais, porque ele não tem curso.
    const card = catalog.flashcards.find((item) => item.courseIds.length > 0)
    if (!card) throw new Error('a amostra precisa de um card')

    const { status } = await call(`/flashcards/${card.id}/reviews`, 'POST', { grade: 'good' })
    expect(status).toBe(201)
  })
})

describe('GET /flashcards/session (§5.1)', () => {
  it('devolve a fila do lote do dia e a de um assunto', async () => {
    const today = flashcardSessionSchema.parse(
      (await call(`/flashcards/session?courseId=${angra}&mode=today`)).body,
    )
    const deck = flashcardDeckSchema.parse((await call(`/flashcards?courseId=${angra}`)).body)
    expect(today.cards).toHaveLength(deck.remainingToday)
    const topicId = today.cards[0].topicId
    const topic = flashcardSessionSchema.parse(
      (await call(`/flashcards/session?courseId=${angra}&mode=topic&topicId=${topicId}`)).body,
    )
    expect(topic.cards.every((card) => card.topicId === topicId)).toBe(true)
  })

  it('recusa modo inválido e assunto sem id', async () => {
    expect((await call(`/flashcards/session?courseId=${angra}&mode=all`)).status).toBe(400)
    expect((await call(`/flashcards/session?courseId=${angra}&mode=topic`)).status).toBe(400)
  })
})

describe('POST /flashcards/:id/reviews (§3.1 e §5.6)', () => {
  it('grava o botão na hora, com knew coerente, e o lote do dia desce', async () => {
    const before = flashcardDeckSchema.parse((await call(`/flashcards?courseId=${angra}`)).body)
    const session = flashcardSessionSchema.parse(
      (await call(`/flashcards/session?courseId=${angra}&mode=today`)).body,
    )
    const card = session.cards[0]
    const { status, body } = await call(`/flashcards/${card.id}/reviews`, 'POST', {
      grade: 'again',
    })
    expect(status).toBe(201)
    const result = reviewFlashcardResultSchema.parse(body)
    // §3.9: Errei volta em 15 minutos, em aprendizado, e os botões seguintes
    // são os do aprendizado (§5.10).
    expect(result).toMatchObject({
      flashcardId: card.id,
      grade: 'again',
      knew: false,
      interval: { unit: 'minutes', value: 15 },
      status: 'learning',
      nextIntervals: {
        again: { unit: 'minutes', value: 15 },
        hard: { unit: 'minutes', value: 25 },
        good: { unit: 'days', value: 3 },
        easy: { unit: 'days', value: 5 },
      },
    })
    expect(Date.parse(result.dueAt) - Date.parse(result.reviewedAt)).toBe(15 * 60_000)
    expect(readDemoActivity().flashcardReviews.at(-1)).toMatchObject({
      flashcardId: card.id,
      grade: 'again',
      knew: false,
      learningSteps: true,
    })
    // §4.7: o card sai do lote e fica voltando, com a hora da volta.
    const deck = flashcardDeckSchema.parse((await call(`/flashcards?courseId=${angra}`)).body)
    expect(deck.remainingToday).toBe(before.remainingToday - 1)
    expect(deck.reviewToday + deck.newToday).toBe(deck.remainingToday)
    expect(deck.reviewedToday).toBe(1)
    expect(deck.returningCount).toBe(before.returningCount + 1)
    expect(deck.nextReturnAt).toBe(result.dueAt)
  })

  it('o card errado volta ao lote, em "para revisar", quando vence (§3.10)', async () => {
    const before = flashcardDeckSchema.parse((await call(`/flashcards?courseId=${angra}`)).body)
    const session = flashcardSessionSchema.parse(
      (await call(`/flashcards/session?courseId=${angra}&mode=today`)).body,
    )
    const card = session.cards[0]
    const result = reviewFlashcardResultSchema.parse(
      (await call(`/flashcards/${card.id}/reviews`, 'POST', { grade: 'again' })).body,
    )
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(new Date(Date.parse(result.dueAt) + 1_000))
      const deck = flashcardDeckSchema.parse((await call(`/flashcards?courseId=${angra}`)).body)
      expect(deck.returningCount).toBe(before.returningCount)
      expect(deck.reviewToday).toBeGreaterThanOrEqual(1)
      const again = flashcardSessionSchema.parse(
        (await call(`/flashcards/session?courseId=${angra}&mode=today`)).body,
      )
      expect(again.cards.some((item) => item.id === card.id)).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('Difícil no aprendizado volta em 25 minutos; Bom, em 3 dias (§3.9)', async () => {
    const session = flashcardSessionSchema.parse(
      (await call(`/flashcards/session?courseId=${angra}&mode=today`)).body,
    )
    const [first, second] = session.cards
    await call(`/flashcards/${first.id}/reviews`, 'POST', { grade: 'again' })
    const hard = reviewFlashcardResultSchema.parse(
      (await call(`/flashcards/${first.id}/reviews`, 'POST', { grade: 'hard' })).body,
    )
    expect(hard.interval).toEqual({ unit: 'minutes', value: 25 })
    expect(hard.status).toBe('learning')
    if (second.status === 'new') {
      const good = reviewFlashcardResultSchema.parse(
        (await call(`/flashcards/${second.id}/reviews`, 'POST', { grade: 'good' })).body,
      )
      expect(good.interval).toEqual({ unit: 'days', value: 3 })
    }
  })

  it('recusa corpo inválido e card fora dos cursos do aluno', async () => {
    const card = catalog.flashcards.find((item) => item.courseIds.includes(angra))
    expect((await call(`/flashcards/${card?.id}/reviews`, 'POST', { knew: true })).status).toBe(400)
    expect((await call(`/flashcards/${card?.id}/reviews`, 'POST', { grade: 'ok' })).status).toBe(
      400,
    )
    expect(
      (
        await call('/flashcards/00000000-0000-4000-8000-000000000000/reviews', 'POST', {
          grade: 'good',
        })
      ).status,
    ).toBe(404)
  })
})
