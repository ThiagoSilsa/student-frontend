import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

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
import type { ClassifyQuiz, StudyCatalog } from '#/shared/types/study-catalog.types'

import { quizCorrectionSchema, quizDetailSchema, quizListSchema } from '../schemas/quiz.schema'
import { registerQuizMockRoutes } from './quiz-mock.routes'

let catalog: StudyCatalog
let angra: string
let saoGoncalo: string
let freeCourse: string
let susp: ClassifyQuiz

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  const contests = catalog.courses.filter((course) => course.kind === 'contest')
  angra = contests[0].id
  saoGoncalo = contests[1].id
  freeCourse = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
  const found = catalog.quizzes.find((quiz) => quiz.kind === 'classify')
  if (!found || found.kind !== 'classify') throw new Error('a amostra tem um quiz de classificar')
  susp = found
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date()))
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo do aluno ausente')
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
  resetMockRoutes()
  registerQuizMockRoutes()
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
  clearAuthSession()
  resetMockRoutes()
})

/** Põe o curso livre (sem quiz) entre os cursos do aluno. */
function enrollFreeCourse() {
  updateDemoStudent((state) => ({ ...state, courseIds: [...state.courseIds, freeCourse] }))
}

async function call(endpoint: string, method = 'GET', body?: unknown) {
  const response = resolveMockResponse({ endpoint, method, body })
  const text = await response.text()
  return { status: response.status, body: text ? (JSON.parse(text) as unknown) : null }
}

describe('GET /quizzes (regras de Quiz, §2)', () => {
  it('lista os quizzes do curso por disciplina, com o histórico fabricado', async () => {
    const { status, body } = await call(`/quizzes?courseId=${angra}`)
    expect(status).toBe(200)
    const list = quizListSchema.parse(body)
    const quizzes = list.data.flatMap((group) => group.quizzes)
    expect(quizzes).toHaveLength(4)
    expect(quizzes.some((quiz) => quiz.stats.seen > 0)).toBe(true)
  })

  it('curso sem quiz dá lista vazia; curso inválido ou de fora, recusa (§2.3)', async () => {
    expect((await call(`/quizzes?courseId=${freeCourse}`)).status).toBe(422)
    enrollFreeCourse()
    expect(await call(`/quizzes?courseId=${freeCourse}`)).toEqual({
      status: 200,
      body: { data: [] },
    })
    expect((await call('/quizzes?courseId=abc')).status).toBe(400)
    expect((await call('/quizzes?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(404)
  })
})

describe('sem curso (§2.6, D57)', () => {
  it('lista todos os quizzes do catálogo e abre qualquer um', async () => {
    const list = quizListSchema.parse((await call('/quizzes')).body)
    const quizzes = list.data.flatMap((group) => group.quizzes)
    const inSomeCourse = catalog.quizzes.filter((quiz) => quiz.courseIds.length > 0)

    expect(quizzes.map((quiz) => quiz.id).sort()).toEqual(
      inSomeCourse.map((quiz) => quiz.id).sort(),
    )
    expect((await call(`/quizzes/${susp.id}`)).status).toBe(200)
  })

  it('o aluno sem curso responde a qualquer quiz do catálogo', async () => {
    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    const item = susp.items[0]
    const { status } = await call(`/quizzes/${susp.id}/answers`, 'POST', {
      itemId: item.id,
      answer: item.answer,
    })
    expect(status).toBe(201)
  })
})

describe('GET /quizzes/:id (§4; ADR 0005, decisão 4)', () => {
  it('devolve o quiz sem as respostas', async () => {
    const { status, body } = await call(`/quizzes/${susp.id}?courseId=${angra}`)
    expect(status).toBe(200)
    const detail = quizDetailSchema.parse(body)
    expect(detail.id).toBe(susp.id)
    expect(JSON.stringify(body)).not.toContain(susp.items[0].hint)
  })

  it('quiz fora do curso pedido é 404 QUIZ_FORA_DO_CURSO, e o desconhecido, QUIZ_NAO_ENCONTRADO (§2.3)', async () => {
    enrollFreeCourse()
    const outside = await call(`/quizzes/${susp.id}?courseId=${freeCourse}`)
    expect(outside).toMatchObject({ status: 404, body: { code: 'QUIZ_FORA_DO_CURSO' } })
    const unknown = await call(`/quizzes/00000000-0000-4000-8000-000000000000?courseId=${angra}`)
    expect(unknown).toMatchObject({ status: 404, body: { code: 'QUIZ_NAO_ENCONTRADO' } })
  })
})

describe('POST /quizzes/:id/answers (§5.2 e §6.1)', () => {
  it('grava a resposta e devolve a correção com o histórico do item', async () => {
    const item = susp.items[0]
    const before = readDemoActivity().quizAnswers.filter((a) => a.itemId === item.id).length
    const { status, body } = await call(`/quizzes/${susp.id}/answers`, 'POST', {
      itemId: item.id,
      answer: item.answer,
    })
    expect(status).toBe(201)
    const correction = quizCorrectionSchema.parse(body)
    expect(correction).toMatchObject({ correct: true, answer: item.answer, article: item.article })
    expect(correction.history.attempts).toBe(before + 1)
    expect(readDemoActivity().quizAnswers.at(-1)).toMatchObject({
      quizId: susp.id,
      itemId: item.id,
      correct: true,
    })
  })

  it('o histórico é global: o mesmo quiz mostra o mesmo domínio nos dois cursos (§6.1)', async () => {
    const item = susp.items[1]
    const wrong = susp.lists.find((list) => list.key !== item.answer)?.key ?? ''
    await call(`/quizzes/${susp.id}/answers`, 'POST', { itemId: item.id, answer: wrong })
    const inAngra = quizDetailSchema.parse(
      (await call(`/quizzes/${susp.id}?courseId=${angra}`)).body,
    )
    const inSg = quizDetailSchema.parse(
      (await call(`/quizzes/${susp.id}?courseId=${saoGoncalo}`)).body,
    )
    expect(inAngra.stats).toEqual(inSg.stats)
    expect(inAngra.items.find((entry) => entry.id === item.id)?.state.pendingError).toBe(true)
  })

  it('recusa resposta que não é lista do quiz, item de fora e corpo inválido', async () => {
    const item = susp.items[0]
    const post = (body: unknown) => call(`/quizzes/${susp.id}/answers`, 'POST', body)
    expect((await post({ itemId: item.id, answer: 'Z' })).status).toBe(400)
    expect(
      (await post({ itemId: '00000000-0000-4000-8000-000000000000', answer: 'P' })).status,
    ).toBe(422)
    expect((await post({ answer: 'P' })).status).toBe(400)
    expect(
      (
        await call('/quizzes/00000000-0000-4000-8000-000000000000/answers', 'POST', {
          itemId: item.id,
          answer: 'P',
        })
      ).status,
    ).toBe(404)
  })
})
