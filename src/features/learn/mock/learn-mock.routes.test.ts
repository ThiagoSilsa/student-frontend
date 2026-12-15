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
import { summaryViewSchema } from '#/shared/schemas/summary-content.schema'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  learnIndexSchema,
  learnSearchResultSchema,
  learnTopicViewSchema,
  summaryReviewResultSchema,
} from '../schemas/learn.schema'
import { registerLearnMockRoutes } from './learn-mock.routes'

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
  registerLearnMockRoutes()
})

afterEach(() => {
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

/** O primeiro assunto do índice do curso. */
async function firstTopic(courseId: string) {
  const index = learnIndexSchema.parse((await call(`/learn?courseId=${courseId}`)).body)
  return index.disciplines[0].topics[0]
}

describe('GET /learn (regras de Aprendizado, §2)', () => {
  it('devolve o índice do curso, com o revisado fabricado', async () => {
    const { status, body } = await call(`/learn?courseId=${angra}`)
    expect(status).toBe(200)
    const index = learnIndexSchema.parse(body)
    const topics = index.disciplines.flatMap((discipline) => discipline.topics)
    expect(topics.some((topic) => topic.reviewedCount > 0)).toBe(true)
  })

  it('recusa curso inválido, desconhecido ou de fora', async () => {
    expect((await call('/learn?courseId=abc')).status).toBe(400)
    expect((await call('/learn?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(404)
    expect((await call(`/learn?courseId=${freeCourse}`)).status).toBe(422)
  })
})

describe('sem curso (§2.6, D57)', () => {
  it('o índice, o assunto e a busca são de todo o catálogo', async () => {
    const all = learnIndexSchema.parse((await call('/learn')).body)
    const inAngra = learnIndexSchema.parse((await call(`/learn?courseId=${angra}`)).body)
    const topicIds = (index: typeof all) =>
      index.disciplines.flatMap((discipline) => discipline.topics.map((topic) => topic.id))

    expect(all.courseId).toBeNull()
    expect(topicIds(all)).toEqual(expect.arrayContaining(topicIds(inAngra)))
    // O curso livre tem material que Angra não tem.
    const free = catalog.summaries.find(
      (item) => item.courseIds.includes(freeCourse) && !item.courseIds.includes(angra),
    )
    if (free) expect(topicIds(all)).toContain(free.topicId)

    const topic = all.disciplines[0].topics[0]
    expect((await call(`/learn/topics/${topic.id}`)).status).toBe(200)
    expect((await call(`/learn/search?q=${encodeURIComponent('licença')}`)).status).toBe(200)
  })

  it('o aluno sem curso marca e lê qualquer resumo do catálogo', async () => {
    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    const summary = catalog.summaries.find((item) => item.courseIds.includes(freeCourse))
    if (!summary) throw new Error('a amostra precisa de um resumo do curso livre')

    expect((await call(`/learn/summaries/${summary.id}`)).status).toBe(200)
    const marked = await call(`/learn/summaries/${summary.id}/review`, 'PUT', { reviewed: true })
    expect(marked.status).toBe(200)
  })
})

describe('GET /learn/topics/:id (§2.3, §3 e §6)', () => {
  it('devolve o assunto do curso; fora do curso, 404', async () => {
    const topic = await firstTopic(angra)
    const view = learnTopicViewSchema.parse(
      (await call(`/learn/topics/${topic.id}?courseId=${angra}`)).body,
    )
    expect(view.summaries).toHaveLength(topic.summaryCount)
    const outside = await call(
      `/learn/topics/00000000-0000-4000-8000-000000000000?courseId=${angra}`,
    )
    expect(outside).toMatchObject({ status: 404, body: { code: 'ASSUNTO_FORA_DO_CURSO' } })
  })
})

describe('GET /learn/search (§7)', () => {
  it('procura nos resumos do curso; menos de 2 letras é recusado', async () => {
    const result = learnSearchResultSchema.parse(
      (await call(`/learn/search?courseId=${angra}&q=${encodeURIComponent('licença')}`)).body,
    )
    expect(result.query).toBe('licença')
    expect((await call(`/learn/search?courseId=${angra}&q=a`)).status).toBe(400)
  })
})

describe('PUT /learn/summaries/:id/review (§5)', () => {
  it('marca e desmarca, global: vale nos dois cursos', async () => {
    const topic = await firstTopic(angra)
    const view = learnTopicViewSchema.parse(
      (await call(`/learn/topics/${topic.id}?courseId=${angra}`)).body,
    )
    const summary = view.summaries.find((item) => item.review === null) ?? view.summaries[0]

    const marked = await call(`/learn/summaries/${summary.id}/review`, 'PUT', { reviewed: true })
    expect(marked.status).toBe(200)
    expect(summaryReviewResultSchema.parse(marked.body).reviewed).toBe(true)
    expect(readDemoActivity().summaryReviews.at(-1)).toMatchObject({
      summaryId: summary.id,
      reviewed: true,
    })

    // No outro curso que tem o resumo, ele também está revisado (§5.1).
    const other = catalog.summaries.find((item) => item.id === summary.id)
    if (other?.courseIds.includes(saoGoncalo)) {
      const there = learnTopicViewSchema.parse(
        (await call(`/learn/topics/${topic.id}?courseId=${saoGoncalo}`)).body,
      )
      expect(there.summaries.find((item) => item.id === summary.id)?.review).not.toBeNull()
    }

    await call(`/learn/summaries/${summary.id}/review`, 'PUT', { reviewed: false })
    const after = learnTopicViewSchema.parse(
      (await call(`/learn/topics/${topic.id}?courseId=${angra}`)).body,
    )
    expect(after.summaries.find((item) => item.id === summary.id)?.review).toBeNull()
  })

  it('recusa corpo inválido e resumo fora dos cursos do aluno', async () => {
    const summary = catalog.summaries[0]
    expect(
      (await call(`/learn/summaries/${summary.id}/review`, 'PUT', { reviewed: 'sim' })).status,
    ).toBe(400)
    expect(
      (
        await call('/learn/summaries/00000000-0000-4000-8000-000000000000/review', 'PUT', {
          reviewed: true,
        })
      ).status,
    ).toBe(404)
  })
})

describe('GET /learn/summaries/:id (§3.6)', () => {
  it('devolve o resumo de um curso do aluno, sem curso na consulta', async () => {
    const summary = catalog.summaries.find((item) => item.courseIds.includes(angra))
    if (!summary) throw new Error('a amostra precisa de um resumo de Angra')
    const { status, body } = await call(`/learn/summaries/${summary.id}`)
    expect(status).toBe(200)
    expect(summaryViewSchema.parse(body)).toMatchObject({ id: summary.id, title: summary.title })
  })

  it('recusa resumo fora dos cursos do aluno, ou que não existe', async () => {
    const summary = catalog.summaries.find(
      (item) => item.courseIds.includes(angra) && !item.courseIds.includes(saoGoncalo),
    )
    if (!summary) throw new Error('a amostra precisa de um resumo só de Angra')
    updateDemoStudent((state) => ({
      ...state,
      courseIds: [saoGoncalo],
      activeCourseId: saoGoncalo,
    }))
    expect((await call(`/learn/summaries/${summary.id}`)).status).toBe(404)
    expect((await call('/learn/summaries/00000000-0000-4000-8000-000000000000')).status).toBe(404)
  })
})
