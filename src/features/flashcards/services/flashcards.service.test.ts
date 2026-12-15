import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import flashcardsService from './flashcards.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const COURSE = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const TOPIC = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'
const CARD = '7d2e4f0a-3b5c-4d8e-9f0a-0b1c2d3e4f5a'
const COUNTS = { total: 1, new: 1, learning: 0, mastered: 0, due: 0 }

beforeEach(() => {
  makeRequest.mockReset()
})

describe('flashcardsService', () => {
  it('pede o baralho do curso e valida a resposta', async () => {
    makeRequest.mockResolvedValue({
      courseId: COURSE,
      today: '2026-12-14',
      perDay: 20,
      remainingToday: 1,
      reviewToday: 1,
      newToday: 0,
      reviewedToday: 0,
      returningCount: 0,
      nextReturnAt: null,
      counts: COUNTS,
      disciplines: [
        { id: TOPIC, name: 'Direito', topics: [{ id: TOPIC, name: 'Atos', counts: COUNTS }] },
      ],
    })
    const deck = await flashcardsService.deck(COURSE)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/flashcards?courseId=${COURSE}`,
      method: 'GET',
    })
    expect(deck.remainingToday).toBe(1)
  })

  it('pede a sessão do dia sem assunto e a do assunto com ele', async () => {
    makeRequest.mockResolvedValue({ mode: 'today', topicId: null, cards: [] })
    await flashcardsService.session(COURSE, 'today', TOPIC)
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/flashcards/session?courseId=${COURSE}&mode=today`,
      method: 'GET',
    })
    makeRequest.mockResolvedValue({ mode: 'topic', topicId: TOPIC, cards: [] })
    await flashcardsService.session(COURSE, 'topic', TOPIC)
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: `/flashcards/session?courseId=${COURSE}&mode=topic&topicId=${TOPIC}`,
      method: 'GET',
    })
  })

  it('sem curso, pede o baralho e a sessão sem courseId (§2.5)', async () => {
    makeRequest.mockResolvedValue({ mode: 'today', topicId: null, cards: [] })
    await flashcardsService.session(null, 'today')
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: '/flashcards/session?mode=today',
      method: 'GET',
    })
    makeRequest.mockResolvedValue({
      courseId: null,
      today: '2026-12-14',
      perDay: 20,
      remainingToday: 0,
      reviewToday: 0,
      newToday: 0,
      reviewedToday: 0,
      returningCount: 0,
      nextReturnAt: null,
      counts: COUNTS,
      disciplines: [],
    })
    expect((await flashcardsService.deck(null)).courseId).toBeNull()
    expect(makeRequest).toHaveBeenLastCalledWith({ endpoint: '/flashcards', method: 'GET' })
  })

  it('grava a revisão e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({
      flashcardId: CARD,
      grade: 'good',
      knew: true,
      reviewedAt: '2026-12-14T18:00:00.000Z',
      interval: { unit: 'days', value: 3 },
      ease: 2.5,
      dueAt: '2026-12-17T18:00:00.000Z',
      dueOn: '2026-12-17',
      status: 'learning',
      nextIntervals: {
        again: { unit: 'minutes', value: 15 },
        hard: { unit: 'days', value: 4 },
        good: { unit: 'days', value: 8 },
        easy: { unit: 'days', value: 10 },
      },
    })
    await expect(flashcardsService.review(CARD, 'good')).resolves.toMatchObject({
      interval: { unit: 'days', value: 3 },
    })
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/flashcards/${CARD}/reviews`,
      method: 'POST',
      body: { grade: 'good' },
    })
    makeRequest.mockResolvedValue({ flashcardId: CARD })
    await expect(flashcardsService.review(CARD, 'good')).rejects.toThrow()
  })
})
