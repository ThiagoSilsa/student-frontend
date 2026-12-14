import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import questionsService from './questions.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)

const QUESTION = 'dc8acdc4-29d1-5afb-8806-8b0cb6fc07f8'
const COMMENT = '0b6f6c1e-8d2a-4f3b-9c1d-2e3f4a5b6c7d'
const COURSE = '47bdfb74-2bd0-579f-a75c-b327f12ff762'
const NOW = '2026-12-14T12:00:00.000Z'

const COMMENT_VIEW = {
  id: COMMENT,
  questionId: QUESTION,
  authorName: 'Ana',
  text: 'Boa questão.',
  createdAt: NOW,
  likes: 2,
  likedByMe: false,
  reportedByMe: false,
  mine: false,
}

describe('questionsService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('pede a lista com os filtros e recusa resposta fora do contrato', async () => {
    makeRequest.mockResolvedValue({ data: [], count: 0 })

    await expect(
      questionsService.list({
        courseId: COURSE,
        filters: { status: 'wrong' },
        statusAt: NOW,
        offset: 0,
        limit: 20,
      }),
    ).rejects.toThrow()
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/questions?courseId=${COURSE}&status=wrong&statusAt=2026-12-14T12%3A00%3A00.000Z&limit=20&offset=0`,
      method: 'GET',
    })
  })

  it('pede as opções dos filtros do curso', async () => {
    makeRequest.mockResolvedValue({})

    await expect(questionsService.getFilterOptions('curso 1')).rejects.toThrow()
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/questions/filters?courseId=curso%201',
      method: 'GET',
    })
  })

  it('envia a resposta e lê a correção', async () => {
    const result = {
      answer: {
        id: COMMENT,
        questionId: QUESTION,
        choiceIndex: 1,
        correct: false,
        answeredAt: NOW,
        origin: 'questions',
      },
      correction: { correctIndex: 0, comment: 'Porque sim.', article: 'Art. 1º', excerpts: [] },
    }
    makeRequest.mockResolvedValue(result)

    await expect(
      questionsService.answer(QUESTION, { choiceIndex: 1, origin: 'questions' }),
    ).resolves.toEqual(result)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/questions/${QUESTION}/answers`,
      method: 'POST',
      body: { choiceIndex: 1, origin: 'questions' },
    })
  })

  it('lê estatística e histórico da questão', async () => {
    makeRequest.mockResolvedValueOnce({
      questionId: QUESTION,
      totalAnswers: 3,
      choiceCounts: [1, 2],
    })
    makeRequest.mockResolvedValueOnce({ questionId: QUESTION, answers: [] })

    await expect(questionsService.getStatistics(QUESTION)).resolves.toMatchObject({
      totalAnswers: 3,
    })
    await expect(questionsService.getHistory(QUESTION)).resolves.toEqual({
      questionId: QUESTION,
      answers: [],
    })
    expect(makeRequest).toHaveBeenNthCalledWith(1, {
      endpoint: `/questions/${QUESTION}/stats`,
      method: 'GET',
    })
    expect(makeRequest).toHaveBeenNthCalledWith(2, {
      endpoint: `/questions/${QUESTION}/history`,
      method: 'GET',
    })
  })

  it('lista, cria, curte e denuncia comentário', async () => {
    makeRequest.mockResolvedValueOnce({ data: [COMMENT_VIEW], count: 1 })
    makeRequest.mockResolvedValueOnce({ ...COMMENT_VIEW, mine: true })
    makeRequest.mockResolvedValueOnce({ commentId: COMMENT, liked: true, likes: 3 })
    makeRequest.mockResolvedValueOnce({ ...COMMENT_VIEW, reportedByMe: true })

    await expect(questionsService.listComments(QUESTION)).resolves.toMatchObject({ count: 1 })
    await expect(questionsService.createComment(QUESTION, 'Oi')).resolves.toMatchObject({
      mine: true,
    })
    await expect(questionsService.toggleCommentLike(COMMENT)).resolves.toMatchObject({
      liked: true,
    })
    await expect(questionsService.reportComment(COMMENT)).resolves.toMatchObject({
      reportedByMe: true,
    })
    expect(makeRequest.mock.calls.map(([request]) => request.endpoint)).toEqual([
      `/questions/${QUESTION}/comments`,
      `/questions/${QUESTION}/comments`,
      `/comments/${COMMENT}/like`,
      `/comments/${COMMENT}/report`,
    ])
    expect(makeRequest.mock.calls[1][0]).toMatchObject({ method: 'POST', body: { text: 'Oi' } })
  })

  it('reporta um problema na questão', async () => {
    const report = {
      id: COMMENT,
      type: 'other',
      text: 'Faltou a alternativa E.',
      createdAt: NOW,
      status: 'open',
      teamReply: null,
      changedSince: false,
    }
    makeRequest.mockResolvedValue(report)

    await expect(
      questionsService.report(QUESTION, { type: 'other', text: 'Faltou a alternativa E.' }),
    ).resolves.toEqual(report)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/questions/${QUESTION}/reports`,
      method: 'POST',
      body: { type: 'other', text: 'Faltou a alternativa E.' },
    })
  })
})
