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

  it('recusa curso ausente, desconhecido e fora dos cursos do aluno', async () => {
    const free = catalog.courses.find((course) => course.kind === 'free')

    expect((await get('/me/home')).status).toBe(400)
    expect((await get('/me/home?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(404)
    expect((await get(`/me/home?courseId=${free?.id}`)).body.code).toBe(
      'CURSO_FORA_DOS_CURSOS_DO_ALUNO',
    )
  })
})
