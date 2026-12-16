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
  getDemoWorld,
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
  attemptViewSchema,
  mockExamDetailSchema,
  mockExamListSchema,
  savedChoiceSchema,
} from '../schemas/mock-exams.schema'
import { registerMockExamsMockRoutes } from './mock-exams-mock.routes'

let catalog: StudyCatalog
let angra: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  angra = catalog.courses[0].id
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date()))
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo do aluno ausente')
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
  resetMockRoutes()
  registerMockExamsMockRoutes()
})

afterEach(() => {
  vi.useRealTimers()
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

function angraExams() {
  return getDemoWorld().mockExams.filter((exam) => exam.courseId === angra)
}

async function start(examId: string) {
  const response = await call(`/mock-exams/${examId}/attempts`, 'POST')
  return { status: response.status, attempt: attemptViewSchema.parse(response.body) }
}

describe('GET /mock-exams', () => {
  it('lista os simulados do curso, com a tentativa fabricada no histórico', async () => {
    const { status, body } = await call(`/mock-exams?courseId=${angra}`)
    expect(status).toBe(200)
    const list = mockExamListSchema.parse(body)
    expect(list.data.map((item) => item.id)).toEqual(angraExams().map((exam) => exam.id))
    expect(list.data[0]).toMatchObject({ questionCount: 60, durationMinutes: 300, alternatives: 5 })
    expect(list.data[0].attemptCount).toBe(1)
    expect(list.data[0].lastAttempt?.maxPoints).toBe(80)
    expect(list.data[0].inProgress).toBeNull()
  })

  it('sem curso, recusa com CURSO_OBRIGATORIO: o simulado é de um curso (§2.3, D57)', async () => {
    expect(await call('/mock-exams')).toMatchObject({
      status: 400,
      body: { code: 'CURSO_OBRIGATORIO' },
    })
  })

  it('recusa curso inválido ou de fora', async () => {
    expect((await call('/mock-exams?courseId=x')).status).toBe(400)
    expect((await call('/mock-exams?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(
      404,
    )
  })
})

describe('GET /mock-exams/:id', () => {
  it('traz a composição, o corte e as tentativas', async () => {
    const exam = angraExams()[0]
    const detail = mockExamDetailSchema.parse((await call(`/mock-exams/${exam.id}`)).body)
    expect(detail.complete).toBe(true)
    expect(detail.maxPoints).toBe(80)
    expect(detail.composition).toHaveLength(8)
    expect(detail.cutoff?.noticeItem).toBe('14.6')
    expect(detail.attempts).toHaveLength(1)
  })

  it('recusa simulado desconhecido', async () => {
    const response = await call('/mock-exams/00000000-0000-4000-8000-000000000000')
    expect(response).toMatchObject({ status: 404, body: { code: 'SIMULADO_NAO_ENCONTRADO' } })
  })
})

describe('a prova', () => {
  it('começa sem correção e, com uma em andamento, continua a mesma', async () => {
    const exam = angraExams()[1]
    const first = await start(exam.id)
    expect(first.status).toBe(201)
    expect(first.attempt.status).toBe('in_progress')
    expect(first.attempt.questions.every((question) => question.correction === null)).toBe(true)
    expect(first.attempt.result).toBeNull()

    const again = await start(exam.id)
    expect(again.status).toBe(200)
    expect(again.attempt.id).toBe(first.attempt.id)

    const detail = mockExamDetailSchema.parse((await call(`/mock-exams/${exam.id}`)).body)
    expect(detail.inProgress?.attemptId).toBe(first.attempt.id)
  })

  it('salva a marcação na hora e recusa questão de fora ou alternativa inexistente', async () => {
    const { attempt } = await start(angraExams()[1].id)
    const [question] = attempt.questions
    const saved = await call(`/mock-exam-attempts/${attempt.id}/answers/${question.id}`, 'PUT', {
      choiceIndex: 2,
    })
    expect(savedChoiceSchema.parse(saved.body)).toEqual({ questionId: question.id, choiceIndex: 2 })

    const reread = attemptViewSchema.parse((await call(`/mock-exam-attempts/${attempt.id}`)).body)
    expect(reread.questions[0].choiceIndex).toBe(2)

    const outside = await call(
      `/mock-exam-attempts/${attempt.id}/answers/00000000-0000-4000-8000-000000000000`,
      'PUT',
      { choiceIndex: 0 },
    )
    expect(outside).toMatchObject({ status: 422, body: { code: 'QUESTAO_FORA_DO_SIMULADO' } })
    const tooFar = await call(`/mock-exam-attempts/${attempt.id}/answers/${question.id}`, 'PUT', {
      choiceIndex: 5,
    })
    expect(tooFar.status).toBe(400)
  })

  it('entrega com a marcação final: nota, correção e só as marcadas no histórico', async () => {
    const { attempt } = await start(angraExams()[1].id)
    const before = readDemoActivity().questionAnswers.length
    const choices = attempt.questions.slice(0, 10).map((question) => ({
      questionId: question.id,
      choiceIndex: 0,
    }))
    const response = await call(`/mock-exam-attempts/${attempt.id}/submit`, 'POST', { choices })
    expect(response.status).toBe(200)
    const finished = attemptViewSchema.parse(response.body)

    expect(finished.status).toBe('finished')
    expect(finished.timedOut).toBe(false)
    expect(finished.result?.blankCount).toBe(50)
    expect(finished.questions.every((question) => question.correction !== null)).toBe(true)
    // §7.4: a correção traz os resumos de cada questão (há resumo para alguma delas).
    expect(
      finished.questions.some((question) => (question.correction?.summaries.length ?? 0) > 0),
    ).toBe(true)
    const added = readDemoActivity().questionAnswers.slice(before)
    expect(added).toHaveLength(10)
    expect(added.every((answer) => answer.origin === 'mock_exam')).toBe(true)

    const twice = await call(`/mock-exam-attempts/${attempt.id}/submit`, 'POST', { choices: [] })
    expect(twice).toMatchObject({ status: 409, body: { code: 'TENTATIVA_ENTREGUE' } })
    const late = await call(
      `/mock-exam-attempts/${attempt.id}/answers/${attempt.questions[0].id}`,
      'PUT',
      { choiceIndex: 1 },
    )
    expect(late.status).toBe(409)
  })

  it('acabado o tempo, entrega no prazo com o que estava marcado', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-14T13:00:00.000Z'))
    const exam = angraExams()[1]
    const { attempt } = await start(exam.id)
    await call(`/mock-exam-attempts/${attempt.id}/answers/${attempt.questions[0].id}`, 'PUT', {
      choiceIndex: 1,
    })

    vi.setSystemTime(new Date('2026-12-14T18:00:00.000Z'))
    const view = attemptViewSchema.parse((await call(`/mock-exam-attempts/${attempt.id}`)).body)
    expect(view.status).toBe('finished')
    expect(view.timedOut).toBe(true)
    expect(view.finishedAt).toBe('2026-12-14T18:00:00.000Z')
    expect(view.finishedAt).toBe(attempt.expiresAt)
    expect(view.questions[0].choiceIndex).toBe(1)
    expect(view.result?.blankCount).toBe(59)

    // A entrega atrasada do aluno recebe o resultado da entrega do tempo.
    const submit = await call(`/mock-exam-attempts/${attempt.id}/submit`, 'POST', { choices: [] })
    expect(submit.status).toBe(200)
    expect(attemptViewSchema.parse(submit.body).timedOut).toBe(true)
  })

  it('recusa tentativa desconhecida', async () => {
    const response = await call('/mock-exam-attempts/00000000-0000-4000-8000-000000000000')
    expect(response).toMatchObject({ status: 404, body: { code: 'TENTATIVA_NAO_ENCONTRADA' } })
  })
})

describe('o resultado de um curso que o aluno deixou (§2.4, D60)', () => {
  /** Tira Angra dos cursos do aluno, como Minha conta ou a escolha de cursos. */
  function leaveAngra() {
    updateDemoStudent((state) => ({
      ...state,
      courseIds: state.courseIds.filter((id) => id !== angra),
      activeCourseId: state.activeCourseId === angra ? null : state.activeCourseId,
    }))
  }

  it('abre a tentativa entregue só para leitura, com courseLeft', async () => {
    const attempt = readDemoActivity().mockExamAttempts.find((item) =>
      angraExams().some((exam) => exam.id === item.mockExamId),
    )
    if (!attempt) throw new Error('tentativa fabricada de Angra ausente')
    const enrolled = attemptViewSchema.parse((await call(`/mock-exam-attempts/${attempt.id}`)).body)
    expect(enrolled.courseLeft).toBe(false)

    leaveAngra()
    const response = await call(`/mock-exam-attempts/${attempt.id}`)
    expect(response.status).toBe(200)
    const view = attemptViewSchema.parse(response.body)
    expect(view).toMatchObject({ status: 'finished', courseLeft: true, courseId: angra })
    expect(view.result).not.toBeNull()
    expect(view.questions.every((question) => question.correction !== null)).toBe(true)
  })

  it('sem curso nenhum, a revisão vem sem resumos (regras de Questões, §5.5, D65)', async () => {
    const attempt = readDemoActivity().mockExamAttempts.find((item) =>
      angraExams().some((exam) => exam.id === item.mockExamId),
    )
    if (!attempt) throw new Error('tentativa fabricada de Angra ausente')
    const enrolled = attemptViewSchema.parse((await call(`/mock-exam-attempts/${attempt.id}`)).body)
    expect(
      enrolled.questions.some((question) => (question.correction?.summaries.length ?? 0) > 0),
    ).toBe(true)

    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    const view = attemptViewSchema.parse((await call(`/mock-exam-attempts/${attempt.id}`)).body)
    expect(view.questions.every((question) => question.correction?.summaries.length === 0)).toBe(
      true,
    )
  })

  it('o resto continua pedindo o curso: regras, começar, a prova em andamento e a entrega', async () => {
    const exam = angraExams()[1]
    const { attempt } = await start(exam.id)
    leaveAngra()

    expect((await call(`/mock-exams/${exam.id}`)).status).toBe(404)
    expect((await call(`/mock-exams/${exam.id}/attempts`, 'POST')).status).toBe(404)
    expect(await call(`/mock-exam-attempts/${attempt.id}`)).toMatchObject({
      status: 404,
      body: { code: 'TENTATIVA_NAO_ENCONTRADA' },
    })
    expect(
      (await call(`/mock-exam-attempts/${attempt.id}/submit`, 'POST', { choices: [] })).status,
    ).toBe(404)
    expect((await call('/mock-exams')).body).toMatchObject({ code: 'CURSO_OBRIGATORIO' })
  })
})

describe('a entrega do tempo de um curso deixado (§2.4 e §4.5)', () => {
  it('a entrega atrasada de um curso deixado recebe o resultado da entrega do tempo, só para leitura', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-14T13:00:00.000Z'))
    const { attempt } = await start(angraExams()[1].id)
    updateDemoStudent((state) => ({
      ...state,
      courseIds: state.courseIds.filter((id) => id !== angra),
      activeCourseId: state.activeCourseId === angra ? null : state.activeCourseId,
    }))

    vi.setSystemTime(new Date('2026-12-14T18:00:00.000Z'))
    const submit = await call(`/mock-exam-attempts/${attempt.id}/submit`, 'POST', { choices: [] })
    expect(submit.status).toBe(200)
    expect(attemptViewSchema.parse(submit.body)).toMatchObject({ timedOut: true, courseLeft: true })
  })
})
