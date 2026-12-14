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
      reviewedToday: 0,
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

  it('grava a revisão e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({
      flashcardId: CARD,
      knew: true,
      reviewedAt: '2026-12-14T18:00:00.000Z',
      box: 1,
      dueOn: '2026-12-15',
      status: 'learning',
    })
    await expect(flashcardsService.review(CARD, true)).resolves.toMatchObject({ box: 1 })
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/flashcards/${CARD}/reviews`,
      method: 'POST',
      body: { knew: true },
    })
    makeRequest.mockResolvedValue({ flashcardId: CARD })
    await expect(flashcardsService.review(CARD, true)).rejects.toThrow()
  })
})
