import { beforeAll, describe, expect, it } from 'vitest'

import { parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'
import type { FlashcardGrade, FlashcardReview } from '#/shared/types/student-activity.types'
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
    grade: null,
    learningSteps: false,
    reviewedAt,
  }
}

/** Uma revisão com um dos quatro botões (§5.6). */
function graded(flashcardId: string, grade: FlashcardGrade, reviewedAt: string) {
  return { ...review(flashcardId, grade !== 'again', reviewedAt), grade }
}

describe('deckOf e buildDeck sem curso (§2.5, D57)', () => {
  it('o baralho é o de todos os cards que estão em algum curso', () => {
    const all = deckOf(catalog, null)
    expect(all).toHaveLength(catalog.flashcards.filter((card) => card.courseIds.length > 0).length)
    expect(all.length).toBeGreaterThan(deckOf(catalog, angra).length)

    const result = buildDeck({ catalog, courseId: null, reviews: [], now: NOW, perDay: 20 })
    expect(flashcardDeckSchema.parse(result)).toEqual(result)
    expect(result).toMatchObject({ courseId: null, newToday: 20 })
    expect(result.counts.total).toBe(all.length)
  })
})

describe('buildDeck (regras de Flashcards, §2 e §4)', () => {
  it('agrupa o baralho por disciplina e assunto, com as contagens', () => {
    const deck = deckOf(catalog, angra)
    const reviews = [
      // Vencido hoje (caixa 1 ontem).
      review(deck[0].id, true, '2026-12-13T12:00:00.000Z'),
      // Dominado: revisões antigas até a caixa 4, intervalo de 14 dias (§3.7 e §3.8).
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
    // §4.5: o vencido entra fora do limite, que é só dos novos.
    expect(result).toMatchObject({
      remainingToday: 21,
      reviewToday: 1,
      newToday: 20,
      reviewedToday: 0,
    })
  })

  it('o lote desce com os novos vistos hoje (§4.5)', () => {
    const deck = deckOf(catalog, angra)
    const reviews = deck.slice(0, 5).map((card) => review(card.id, false, NOW.toISOString()))
    const result = buildDeck({ catalog, courseId: angra, reviews, now: NOW, perDay: 20 })
    expect(result).toMatchObject({
      remainingToday: 15,
      reviewToday: 0,
      newToday: 15,
      reviewedToday: 5,
    })
  })

  it('curso sem flashcard dá o baralho vazio (§2.3)', () => {
    const result = buildDeck({ catalog, courseId: freeCourse, reviews: [], now: NOW, perDay: 20 })
    expect(result.counts.total).toBe(0)
    expect(result.disciplines).toEqual([])
    expect(result.remainingToday).toBe(0)
  })
})

describe('as disciplinas do edital (§2.7; cursos e recorte, §5.18)', () => {
  const sg = () => catalog.courses.find((course) => course.shortName === 'GM São Gonçalo')
  const tortura = () => catalog.topics.find((topic) => topic.name.startsWith('Lei 9.455'))?.id ?? ''

  it('em São Gonçalo, o baralho segue o edital: sem Direitos Humanos, Tortura em Extravagante', () => {
    const course = sg()
    if (!course) throw new Error('a amostra precisa de São Gonçalo')
    const deck = buildDeck({ catalog, courseId: course.id, reviews: [], now: NOW, perDay: 20 })
    const sections = course.syllabus.map((section) => section.id)
    expect(deck.disciplines.map((d) => d.name)).not.toContain('Direitos Humanos')
    const positions = deck.disciplines.map((d) => sections.indexOf(d.id))
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    const withTortura = deck.disciplines.find((d) => d.topics.some((t) => t.id === tortura()))
    expect(withTortura?.name).toBe('Legislação Extravagante')
  })

  it('a sessão diz a disciplina do edital do curso', () => {
    const course = sg()
    if (!course) throw new Error('a amostra precisa de São Gonçalo')
    const input = { catalog, reviews: [], now: NOW, perDay: 20, mode: 'topic' as const }
    const inSg = buildSession({ ...input, courseId: course.id, topicId: tortura() })
    const inAngra = buildSession({ ...input, courseId: angra, topicId: tortura() })
    expect(inSg.cards.length).toBeGreaterThan(0)
    expect(new Set(inSg.cards.map((card) => card.disciplineName))).toEqual(
      new Set(['Legislação Extravagante']),
    )
    expect(new Set(inAngra.cards.map((card) => card.disciplineName))).toEqual(
      new Set(['Direitos Humanos']),
    )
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
    // §5.10: os botões do card novo, em minutos e em dias.
    expect(session.cards[0].nextIntervals).toEqual({
      again: { unit: 'minutes', value: 15 },
      hard: { unit: 'minutes', value: 25 },
      good: { unit: 'days', value: 3 },
      easy: { unit: 'days', value: 5 },
    })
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

describe('reviewResult (§3.5, §3.6, §3.9 e §5.8)', () => {
  it('dá o intervalo, o fator, a volta e os próximos intervalos', () => {
    // Uma revisão antiga (§3.8): caixa 1, intervalo 1.
    const first = review('a0000000-0000-4000-8000-000000000001', true, '2026-12-10T12:00:00.000Z')
    const second = graded(first.flashcardId, 'good', NOW.toISOString())
    expect(reviewResult([first, second], second)).toEqual({
      flashcardId: first.flashcardId,
      grade: 'good',
      knew: true,
      reviewedAt: NOW.toISOString(),
      interval: { unit: 'days', value: 3 },
      ease: 2.5,
      dueAt: '2026-12-17T03:00:00.000Z',
      dueOn: '2026-12-17',
      status: 'learning',
      nextIntervals: {
        again: { unit: 'minutes', value: 15 },
        hard: { unit: 'days', value: 4 },
        good: { unit: 'days', value: 8 },
        easy: { unit: 'days', value: 10 },
      },
    })
  })

  it('o Errei gravado sem learningSteps também volta em 15 minutos (§3.12)', () => {
    const first = review('a0000000-0000-4000-8000-000000000001', true, '2026-12-10T12:00:00.000Z')
    const second = graded(first.flashcardId, 'good', '2026-12-11T12:00:00.000Z')
    const miss = graded(first.flashcardId, 'again', NOW.toISOString())
    expect(reviewResult([first, second, miss], miss)).toMatchObject({
      knew: false,
      interval: { unit: 'minutes', value: 15 },
      ease: 2.3,
      dueAt: new Date(NOW.getTime() + 15 * 60_000).toISOString(),
      nextIntervals: {
        again: { unit: 'minutes', value: 15 },
        hard: { unit: 'minutes', value: 25 },
        good: { unit: 'days', value: 3 },
        easy: { unit: 'days', value: 5 },
      },
    })
  })

  it('o Errei novo volta em 15 minutos e tira 0,2 do fator do card em revisão (§3.9)', () => {
    const first = review('a0000000-0000-4000-8000-000000000001', true, '2026-12-10T12:00:00.000Z')
    const second = graded(first.flashcardId, 'good', '2026-12-11T12:00:00.000Z')
    const miss = { ...graded(first.flashcardId, 'again', NOW.toISOString()), learningSteps: true }
    expect(reviewResult([first, second, miss], miss)).toMatchObject({
      knew: false,
      interval: { unit: 'minutes', value: 15 },
      ease: 2.3,
      dueAt: '2026-12-14T18:15:00.000Z',
      dueOn: '2026-12-14',
      status: 'learning',
      nextIntervals: {
        again: { unit: 'minutes', value: 15 },
        hard: { unit: 'minutes', value: 25 },
        good: { unit: 'days', value: 3 },
        easy: { unit: 'days', value: 5 },
      },
    })
  })
})
