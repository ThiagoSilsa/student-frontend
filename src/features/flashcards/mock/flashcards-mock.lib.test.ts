import { beforeAll, describe, expect, it } from 'vitest'

import { parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'
import type { FlashcardReview } from '#/shared/types/student-activity.types'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { flashcardDeckSchema, flashcardSessionSchema } from '../schemas/flashcards.schema'
import { buildDeck, buildSession, deckOf, reviewResult } from './flashcards-mock.lib'

/** Segunda-feira, 14/12/2026, 15h em Brasília. */
const NOW = new Date('2026-12-14T18:00:00.000Z')

let catalog: StudyCatalog
let angra: string
let freeCourse: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  angra = catalog.courses.find((course) => course.kind === 'contest')?.id ?? ''
  freeCourse = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
})

let sequence = 0
function review(flashcardId: string, knew: boolean, reviewedAt: string): FlashcardReview {
  sequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    flashcardId,
    knew,
    reviewedAt,
  }
}

describe('buildDeck (regras de Flashcards, §2 e §4)', () => {
  it('agrupa o baralho por disciplina e assunto, com as contagens', () => {
    const deck = deckOf(catalog, angra)
    const reviews = [
      // Vencido hoje (caixa 1 ontem).
      review(deck[0].id, true, '2026-12-13T12:00:00.000Z'),
      // Dominado: caixa 4, volta em 14 dias.
      ...[1, 2, 5, 12].map((day) =>
        review(deck[1].id, true, `2026-12-${String(day).padStart(2, '0')}T12:00:00.000Z`),
      ),
    ]
    const result = buildDeck({ catalog, courseId: angra, reviews, now: NOW, perDay: 20 })

    expect(flashcardDeckSchema.parse(result)).toEqual(result)
    expect(result.today).toBe('2026-12-14')
    expect(result.counts).toEqual({
      total: deck.length,
      new: deck.length - 2,
      learning: 1,
      mastered: 1,
      due: 1,
    })
    const topicTotals = result.disciplines.flatMap((d) => d.topics.map((t) => t.counts.total))
    expect(topicTotals.reduce((sum, value) => sum + value, 0)).toBe(deck.length)
    expect(result.remainingToday).toBe(20)
    expect(result.reviewedToday).toBe(0)
  })

  it('o lote desce com as revisões de hoje (§4.3)', () => {
    const deck = deckOf(catalog, angra)
    const reviews = deck.slice(0, 5).map((card) => review(card.id, false, NOW.toISOString()))
    const result = buildDeck({ catalog, courseId: angra, reviews, now: NOW, perDay: 20 })
    expect(result.remainingToday).toBe(15)
    expect(result.reviewedToday).toBe(5)
  })

  it('curso sem flashcard dá o baralho vazio (§2.3)', () => {
    const result = buildDeck({ catalog, courseId: freeCourse, reviews: [], now: NOW, perDay: 20 })
    expect(result.counts.total).toBe(0)
    expect(result.disciplines).toEqual([])
    expect(result.remainingToday).toBe(0)
  })
})

describe('buildSession (§5.1)', () => {
  it('a sessão do dia é o lote que falta', () => {
    const deck = deckOf(catalog, angra)
    const reviews = [review(deck[0].id, true, NOW.toISOString())]
    const session = buildSession({
      catalog,
      courseId: angra,
      reviews,
      now: NOW,
      perDay: 3,
      mode: 'today',
      topicId: null,
    })
    expect(flashcardSessionSchema.parse(session)).toEqual(session)
    expect(session.cards.map((card) => card.id)).toEqual([deck[1].id, deck[2].id])
    expect(session.cards[0].status).toBe('new')
    expect(session.cards[0].disciplineName).toBeTruthy()
  })

  it('a sessão do assunto tem todos os cards dele, na ordem do baralho', () => {
    const deck = deckOf(catalog, angra)
    const topicId = deck[0].topicId
    const session = buildSession({
      catalog,
      courseId: angra,
      reviews: [],
      now: NOW,
      perDay: 0,
      mode: 'topic',
      topicId,
    })
    expect(session.topicId).toBe(topicId)
    expect(session.cards.map((card) => card.id)).toEqual(
      deck.filter((card) => card.topicId === topicId).map((card) => card.id),
    )
  })

  it('assunto fora do baralho dá a fila vazia', () => {
    const session = buildSession({
      catalog,
      courseId: angra,
      reviews: [],
      now: NOW,
      perDay: 20,
      mode: 'topic',
      topicId: '00000000-0000-4000-8000-000000000000',
    })
    expect(session.cards).toEqual([])
  })
})

describe('reviewResult (§3.2 e §3.3)', () => {
  it('dá a caixa e o dia de volta depois da revisão', () => {
    const first = review('a0000000-0000-4000-8000-000000000001', true, '2026-12-10T12:00:00.000Z')
    const second = review('a0000000-0000-4000-8000-000000000001', true, NOW.toISOString())
    expect(reviewResult([first, second], second)).toEqual({
      flashcardId: first.flashcardId,
      knew: true,
      reviewedAt: NOW.toISOString(),
      box: 2,
      dueOn: '2026-12-17',
      status: 'learning',
    })
    const miss = review(first.flashcardId, false, NOW.toISOString())
    expect(reviewResult([first, second, miss], miss)).toMatchObject({ box: 1, dueOn: '2026-12-15' })
  })
})
