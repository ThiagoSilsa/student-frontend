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
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { performanceSchema } from '../schemas/performance.schema'
import { registerPerformanceMockRoutes } from './performance-mock.routes'

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date()))
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo do aluno ausente')
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
  resetMockRoutes()
  registerPerformanceMockRoutes()
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
  clearAuthSession()
  resetMockRoutes()
})

async function call(endpoint: string) {
  const response = resolveMockResponse({ endpoint, method: 'GET' })
  return { status: response.status, body: (await response.json()) as unknown }
}

describe('GET /me/performance (regras de Desempenho)', () => {
  it('devolve o Desempenho global, com o histórico fabricado', async () => {
    const { status, body } = await call('/me/performance')
    expect(status).toBe(200)
    const performance = performanceSchema.parse(body)
    expect(performance.summary.answered).toBe(readDemoActivity().questionAnswers.length)
    expect(performance.disciplines.length).toBeGreaterThan(0)
  })

  it('não muda com o curso ativo (§2.1)', async () => {
    const before = performanceSchema.parse((await call('/me/performance')).body)
    updateDemoStudent((state) => ({ ...state, activeCourseId: state.courseIds[1] }))
    const after = performanceSchema.parse((await call('/me/performance')).body)
    expect(after.summary).toEqual(before.summary)
    expect(after.disciplines).toEqual(before.disciplines)
  })

  it('entrega o simulado vencido antes de contar (§2.4)', async () => {
    const world = buildDemoWorld(catalog, new Date())
    const exam = world.mockExams[0]
    const question = catalog.questions.find((item) => item.id === exam.questionIds[0])
    if (!question) throw new Error('questão do simulado ausente')
    updateDemoStudent((state) => ({
      ...state,
      mockExamDrafts: [
        {
          id: '40000000-0000-4000-8000-000000000001',
          mockExamId: exam.id,
          courseId: exam.courseId,
          startedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          expiresAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          choices: [{ questionId: question.id, choiceIndex: question.correctIndex }],
        },
      ],
    }))
    const before = readDemoActivity().mockExamAttempts.length

    const performance = performanceSchema.parse((await call('/me/performance')).body)

    expect(performance.summary.mockExams).toBe(before + 1)
    expect(performance.mockExams[0]).toMatchObject({ mockExamId: exam.id, timedOut: true })
  })
})
