import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { clearAuthSession, setAuthSession } from '#/shared/lib/auth-storage'
import { brasiliaWeekKey, addCivilDays } from '#/shared/lib/brasilia-week.lib'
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
  updateDemoStudent,
} from '#/shared/mocks/demo-world'
import { stubMemoryStorage } from '#/shared/mocks/storage.test-support'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { rankingSchema } from '../schemas/ranking.schema'
import { registerRankingMockRoutes } from './ranking-mock.routes'

let catalog: StudyCatalog
let angra: string
let saoGoncalo: string
let freeCourse: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  const contests = catalog.courses.filter((course) => course.kind === 'contest')
  angra = contests[0].id
  saoGoncalo = contests[1].id
  freeCourse = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date()))
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo do aluno ausente')
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
  resetMockRoutes()
  registerRankingMockRoutes()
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

describe('GET /ranking sem curso (§2.3, D57)', () => {
  it('recusa com CURSO_OBRIGATORIO: o ranking é de um curso', async () => {
    expect(await call('/ranking')).toMatchObject({
      status: 400,
      body: { code: 'CURSO_OBRIGATORIO' },
    })
  })
})

describe('GET /ranking (regras de Ranking)', () => {
  it('devolve a semana em andamento do curso, com o aluno e a turma', async () => {
    const { status, body } = await call(`/ranking?courseId=${angra}`)
    expect(status).toBe(200)
    const ranking = rankingSchema.parse(body)
    expect(ranking.week.start).toBe(brasiliaWeekKey(new Date()))
    expect(ranking.week.status).toBe('partial')
    expect(ranking.entries.filter((row) => row.isMe)).toHaveLength(1)
    expect(ranking.me.total).toBe(ranking.entries.length)
  })

  it('muda com o curso (§2.1)', async () => {
    const angraRanking = rankingSchema.parse((await call(`/ranking?courseId=${angra}`)).body)
    const sgRanking = rankingSchema.parse((await call(`/ranking?courseId=${saoGoncalo}`)).body)
    expect(sgRanking.courseId).toBe(saoGoncalo)
    expect(sgRanking.entries.length).toBeLessThanOrEqual(angraRanking.entries.length)
  })

  it('abre uma semana fechada da lista e troca a de fora pela em andamento (§4.3)', async () => {
    const lastWeek = addCivilDays(brasiliaWeekKey(new Date()), -7)
    const closed = rankingSchema.parse(
      (await call(`/ranking?courseId=${angra}&week=${lastWeek}`)).body,
    )
    expect(closed.week).toMatchObject({ start: lastWeek, status: 'closed' })
    expect(closed.me.answered).toBeGreaterThan(0)
    const odd = rankingSchema.parse((await call(`/ranking?courseId=${angra}&week=2020-01-06`)).body)
    expect(odd.week.start).toBe(brasiliaWeekKey(new Date()))
  })

  it('abre a 12ª semana anterior, com a turma e o aluno demo com zero (§4.1 e §4.4)', async () => {
    const oldest = addCivilDays(brasiliaWeekKey(new Date()), -7 * 12)
    const ranking = rankingSchema.parse(
      (await call(`/ranking?courseId=${angra}&week=${oldest}`)).body,
    )
    expect(ranking.weeks).toHaveLength(13)
    expect(ranking.week).toMatchObject({ start: oldest, status: 'closed' })
    expect(ranking.me).toMatchObject({ correct: 0, answered: 0, total: ranking.entries.length })
    expect(ranking.entries.filter((row) => !row.isMe).length).toBeGreaterThan(0)
    expect(ranking.me.position).toBe(ranking.entries.find((row) => row.isMe)?.position)
  })

  it('recusa curso inválido, desconhecido ou de fora', async () => {
    expect((await call('/ranking?courseId=abc')).status).toBe(400)
    expect((await call('/ranking?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(404)
    expect((await call(`/ranking?courseId=${freeCourse}`)).status).toBe(422)
    updateDemoStudent((state) => ({ ...state, courseIds: [...state.courseIds, freeCourse] }))
    expect((await call(`/ranking?courseId=${freeCourse}`)).status).toBe(200)
  })

  it('mostra o nome escolhido em Minha conta, abreviado (§5.3)', async () => {
    updateDemoStudent((state) => ({ ...state, profile: { name: 'Zeca Pagodinho Gomes' } }))
    const ranking = rankingSchema.parse((await call(`/ranking?courseId=${angra}`)).body)
    expect(ranking.entries.find((row) => row.isMe)?.name).toBe('Zeca G.')
  })
})
