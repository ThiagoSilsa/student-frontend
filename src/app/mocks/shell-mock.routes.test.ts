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
import { courseListSchema } from '#/shared/schemas/student-profile.schema'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'
import { stubMemoryStorage } from '#/shared/mocks/storage.test-support'

import { registerShellMockRoutes } from './shell-mock.routes'

let catalog: StudyCatalog
let angra: string
let saoGoncalo: string
let free: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  ;[angra, saoGoncalo, free] = catalog.courses.map((course) => course.id)
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date('2026-12-17T15:00:00Z')))
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo do aluno ausente')
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
  resetMockRoutes()
  registerShellMockRoutes()
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
  clearAuthSession()
  resetMockRoutes()
})

async function call(method: 'GET' | 'PUT', endpoint: string, body?: unknown) {
  const response = resolveMockResponse({ endpoint, method, body })
  return { status: response.status, body: (await response.json()) as Record<string, unknown> }
}

describe('GET /me', () => {
  it('devolve o aluno demo com os dois concursos, Angra ativo (regras, §7.1)', async () => {
    const { status, body } = await call('GET', '/me')

    expect(status).toBe(200)
    expect(body).toEqual({
      id: 'demo-student',
      name: 'Lucas Demo',
      email: 'aluno@demo.techlithy.com',
      courseIds: [angra, saoGoncalo],
      activeCourseId: angra,
    })
  })

  it('recusa fora de uma sessão demo', async () => {
    clearAuthSession()

    expect((await call('GET', '/me')).status).toBe(401)
  })
})

describe('GET /courses e GET /me/courses', () => {
  it('lista o catálogo inteiro e só os cursos do aluno', async () => {
    const all = await call('GET', '/courses')
    const mine = await call('GET', '/me/courses')

    expect(all.body.count).toBe(3)
    expect((mine.body.data as { id: string }[]).map((course) => course.id)).toEqual([
      angra,
      saoGoncalo,
    ])
  })

  it('busca no catálogo pelo nome, sem acento (regras, §5.9)', async () => {
    const found = await call('GET', '/courses?search=sao%20goncalo')

    expect(found.body.count).toBe(1)
    expect((found.body.data as { id: string }[]).map((course) => course.id)).toEqual([saoGoncalo])
  })

  it('pagina o catálogo por limit e offset, com o total', async () => {
    const second = await call('GET', '/courses?limit=2&offset=2')

    expect(second.body.count).toBe(3)
    expect((second.body.data as { id: string }[]).map((course) => course.id)).toEqual([free])
  })

  it('traz o tamanho do conteúdo de cada curso, dentro do contrato', async () => {
    const all = await call('GET', '/courses')
    const parsed = courseListSchema.parse(all.body)
    const byId = new Map(parsed.data.map((course) => [course.id, course.contentCounts]))

    expect(byId.get(angra)?.quizzes).toBeGreaterThan(0)
    expect(byId.get(free)?.quizzes).toBe(0)
  })
})

describe('PUT /me/courses', () => {
  it('troca os cursos e guarda a escolha (regras, §5.1)', async () => {
    const { status, body } = await call('PUT', '/me/courses', {
      courseIds: [angra, saoGoncalo, free],
    })

    expect(status).toBe(200)
    expect(body.courseIds).toEqual([angra, saoGoncalo, free])
    expect((await call('GET', '/me')).body.courseIds).toEqual([angra, saoGoncalo, free])
  })

  it('passa o ativo para o primeiro da lista quando ele sai (regras, §5.3)', async () => {
    const { body } = await call('PUT', '/me/courses', { courseIds: [saoGoncalo, free] })

    expect(body.activeCourseId).toBe(saoGoncalo)
  })

  it('aceita ficar sem curso, com o ativo vazio (regras, §5.10, D57)', async () => {
    const { status, body } = await call('PUT', '/me/courses', { courseIds: [] })

    expect(status).toBe(200)
    expect(body).toMatchObject({ courseIds: [], activeCourseId: null })
    expect((await call('GET', '/me/courses')).body.data).toEqual([])
  })

  it('o primeiro curso escolhido sem curso vira o ativo (regras, §5.2)', async () => {
    await call('PUT', '/me/courses', { courseIds: [] })
    const { body } = await call('PUT', '/me/courses', { courseIds: [free, angra] })

    expect(body.activeCourseId).toBe(free)
  })

  it('recusa curso desconhecido e corpo inválido', async () => {
    expect(
      await call('PUT', '/me/courses', { courseIds: ['00000000-0000-4000-8000-000000000000'] }),
    ).toMatchObject({ status: 404, body: { code: 'CURSO_NAO_ENCONTRADO' } })
    expect((await call('PUT', '/me/courses', { cursos: [] })).status).toBe(400)
  })
})

describe('PUT /me/active-course', () => {
  it('troca o curso ativo para um dos cursos do aluno (regras, §5.2)', async () => {
    const { status, body } = await call('PUT', '/me/active-course', { courseId: saoGoncalo })

    expect(status).toBe(200)
    expect(body.activeCourseId).toBe(saoGoncalo)
    expect((await call('GET', '/me')).body.activeCourseId).toBe(saoGoncalo)
  })

  it('recusa curso fora dos cursos do aluno e curso desconhecido', async () => {
    expect(await call('PUT', '/me/active-course', { courseId: free })).toMatchObject({
      status: 422,
      body: { code: 'CURSO_FORA_DOS_CURSOS_DO_ALUNO' },
    })
    expect(
      (await call('PUT', '/me/active-course', { courseId: '00000000-0000-4000-8000-000000000000' }))
        .status,
    ).toBe(404)
  })
})
