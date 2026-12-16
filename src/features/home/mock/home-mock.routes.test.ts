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
  readRawSeed,
  restoreDemoStudentState,
  setDemoWorld,
} from '#/shared/mocks/demo-world'
import { stubMemoryStorage } from '#/shared/mocks/storage.test-support'
import { brasiliaCivilDate } from '#/shared/lib/brasilia-week.lib'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { homeSummarySchema } from '../schemas/home.schema'
import { registerHomeMockRoutes } from './home-mock.routes'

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
  registerHomeMockRoutes()
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
  clearAuthSession()
  resetMockRoutes()
})

async function get(endpoint: string) {
  const response = resolveMockResponse({ endpoint, method: 'GET' })
  return { status: response.status, body: (await response.json()) as Record<string, unknown> }
}

describe('GET /me/home', () => {
  it('devolve o Início do curso dentro do contrato', async () => {
    const [angra] = catalog.courses
    const { status, body } = await get(`/me/home?courseId=${angra.id}`)

    expect(status).toBe(200)
    expect(homeSummarySchema.parse(body).courseId).toBe(angra.id)
  })

  it('sem curso, devolve o Início do aluno sem curso, com o que é global (§2.6)', async () => {
    const { status, body } = await get('/me/home')
    const summary = homeSummarySchema.parse(body)

    expect(status).toBe(200)
    expect(summary).toMatchObject({
      courseId: null,
      course: null,
      flashcards: null,
      ranking: null,
    })
    expect(summary.rhythm.week).toHaveLength(7)
  })

  it('traz os dados do curso e conta no relógio real (§2.3 e §9.1)', async () => {
    const [angra] = catalog.courses
    const summary = homeSummarySchema.parse((await get(`/me/home?courseId=${angra.id}`)).body)

    expect(summary.course).toMatchObject({ id: angra.id, board: 'IDIB', examDate: '2027-01-24' })
    expect(summary.today).toBe(brasiliaCivilDate(new Date()))
  })

  it('recusa curso inválido, desconhecido e fora dos cursos do aluno', async () => {
    const free = catalog.courses.find((course) => course.kind === 'free')

    expect((await get('/me/home?courseId=abc')).status).toBe(400)
    expect((await get('/me/home?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(404)
    expect((await get(`/me/home?courseId=${free?.id}`)).body.code).toBe(
      'CURSO_FORA_DOS_CURSOS_DO_ALUNO',
    )
  })
})
