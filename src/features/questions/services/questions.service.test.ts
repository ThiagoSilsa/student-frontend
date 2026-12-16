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
const NOTEBOOK = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'

const NOTEBOOK_VIEW = {
  id: NOTEBOOK,
  kind: 'custom',
  name: 'Revisão',
  weekStart: null,
  source: 'manual',
  course: null,
  questionCount: 1,
  progress: { answered: 0, correct: 0, wrong: 0 },
  nextPosition: 1,
  solved: false,
  createdAt: NOW,
  recoveredCount: null,
  resetAt: null,
}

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
        scope: {
          kind: 'course',
          courseId: COURSE,
          questionScope: 'course',
          filters: { statuses: ['wrong', 'unanswered'] },
        },
        statusAt: NOW,
        offset: 0,
        limit: 20,
      }),
    ).rejects.toThrow()
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: `/questions?courseId=${COURSE}&statuses=wrong&statuses=unanswered&statusAt=2026-12-14T12%3A00%3A00.000Z&limit=20&offset=0`,
      method: 'GET',
    })
  })

  it('pede as opções dos filtros do curso com os filtros em uso e o instante (§3.14)', async () => {
    makeRequest.mockResolvedValue({})

    await expect(
      questionsService.getFilterOptions({
        courseId: 'curso 1',
        scope: 'all',
        filters: { difficulties: ['hard'], statuses: ['wrong', 'unanswered'] },
        statusAt: '2026-12-16T10:00:00.000Z',
      }),
    ).rejects.toThrow()
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint:
        '/questions/filters?courseId=curso+1&scope=all&difficulties=hard&statuses=wrong&statuses=unanswered&statusAt=2026-12-16T10%3A00%3A00.000Z',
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
        notebookId: null,
      },
      correction: {
        correctIndex: 0,
        comment: 'Porque sim.',
        article: 'Art. 1º',
        excerpts: [],
        summaries: [],
      },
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

  it('pede as questões do caderno e responde com o caderno (regras de Questões, §4.8)', async () => {
    makeRequest.mockResolvedValueOnce({ data: [], count: 0, offset: 0, limit: 20 })
    await questionsService.list({
      scope: { kind: 'notebook', notebookId: NOTEBOOK, questionId: null, courseId: null },
      statusAt: NOW,
      offset: 0,
      limit: 20,
    })
    expect(makeRequest.mock.calls[0][0].endpoint).toBe(
      `/questions?notebookId=${NOTEBOOK}&statusAt=2026-12-14T12%3A00%3A00.000Z&limit=20&offset=0`,
    )

    makeRequest.mockResolvedValueOnce({
      answer: {
        id: COMMENT,
        questionId: QUESTION,
        choiceIndex: 0,
        correct: true,
        answeredAt: NOW,
        origin: 'notebook',
        notebookId: NOTEBOOK,
      },
      correction: {
        correctIndex: 0,
        comment: 'Porque sim.',
        article: '',
        excerpts: [],
        summaries: [],
      },
    })
    await questionsService.answer(QUESTION, {
      choiceIndex: 0,
      origin: 'notebook',
      notebookId: NOTEBOOK,
    })
    expect(makeRequest.mock.calls[1][0]).toMatchObject({
      body: { choiceIndex: 0, origin: 'notebook', notebookId: NOTEBOOK },
    })
  })

  it('lê o caderno, os do aluno e os que têm a questão, e salva nele (§4.9)', async () => {
    makeRequest
      .mockResolvedValueOnce({ ...NOTEBOOK_VIEW, questionIds: [QUESTION] })
      .mockResolvedValueOnce({
        data: [NOTEBOOK_VIEW],
        count: 1,
        currentWeek: { weekStart: '2026-12-14', wrongQuestions: 2 },
      })
      .mockResolvedValueOnce({ questionId: QUESTION, notebookIds: [NOTEBOOK] })
      .mockResolvedValueOnce(NOTEBOOK_VIEW)
      .mockResolvedValueOnce(NOTEBOOK_VIEW)
      .mockResolvedValueOnce(NOTEBOOK_VIEW)

    await expect(questionsService.getNotebook(NOTEBOOK)).resolves.toMatchObject({
      questionIds: [QUESTION],
    })
    await expect(questionsService.listMyNotebooks()).resolves.toMatchObject({ count: 1 })
    await expect(questionsService.getQuestionNotebooks(QUESTION)).resolves.toEqual({
      questionId: QUESTION,
      notebookIds: [NOTEBOOK],
    })
    await questionsService.createNotebook({
      source: 'manual',
      name: 'Revisão',
      questionIds: [QUESTION],
    })
    await questionsService.addToNotebook(NOTEBOOK, QUESTION)
    await questionsService.removeFromNotebook(NOTEBOOK, QUESTION)

    expect(makeRequest.mock.calls.map(([request]) => [request.method, request.endpoint])).toEqual([
      ['GET', `/notebooks/${NOTEBOOK}`],
      ['GET', '/notebooks?kind=custom'],
      ['GET', `/questions/${QUESTION}/notebooks`],
      ['POST', '/notebooks'],
      ['POST', `/notebooks/${NOTEBOOK}/questions`],
      ['DELETE', `/notebooks/${NOTEBOOK}/questions/${QUESTION}`],
    ])
    expect(makeRequest.mock.calls[4][0]).toMatchObject({ body: { questionId: QUESTION } })
  })

  it('recusa o caderno fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...NOTEBOOK_VIEW, kind: 'outro' })

    await expect(questionsService.addToNotebook(NOTEBOOK, QUESTION)).rejects.toThrow()
  })
})
