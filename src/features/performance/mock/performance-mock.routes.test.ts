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

import { performanceSchema, performanceSubjectsSchema } from '../schemas/performance.schema'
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

/** Os cursos do aluno demo, no começo. */
function restoredCourseIds(): string[] {
  return catalog.courses.filter((course) => course.kind === 'contest').map((course) => course.id)
}

/** Um curso do aluno demo. */
function readDemoStudentCourse(index: number): string {
  return restoredCourseIds()[index]
}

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
  })

  it('não muda com o curso ativo (§2.1)', async () => {
    const before = performanceSchema.parse((await call('/me/performance')).body)
    updateDemoStudent((state) => ({ ...state, activeCourseId: state.courseIds[1] }))
    const after = performanceSchema.parse((await call('/me/performance')).body)
    expect(after.summary).toEqual(before.summary)
    expect(after.mostMissed).toEqual(before.mostMissed)
  })

  it('com o curso, os nomes das mais erradas seguem o edital; curso inválido é recusado (§4.18)', async () => {
    const plain = performanceSchema.parse((await call('/me/performance')).body)
    const withCourse = performanceSchema.parse(
      (await call(`/me/performance?courseId=${readDemoStudentCourse(1)}`)).body,
    )
    // Os números não mudam; só os nomes podem mudar.
    expect(withCourse.summary).toEqual(plain.summary)
    expect(withCourse.mostMissed.map((item) => item.questionId)).toEqual(
      plain.mostMissed.map((item) => item.questionId),
    )
    expect((await call('/me/performance?courseId=x')).status).toBe(400)
  })

  it('sem curso, o histórico de quizzes vazio não leva aos quizzes (§4.20, D68)', async () => {
    const plain = performanceSchema.parse((await call('/me/performance')).body)
    const withCourse = performanceSchema.parse(
      (await call(`/me/performance?courseId=${readDemoStudentCourse(0)}`)).body,
    )
    expect(plain.hasQuizzes).toBe(false)
    expect(withCourse.hasQuizzes).toBe(true)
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

describe('GET /me/performance/subjects (§4.6 a §4.10)', () => {
  const courseOf = (index: number) => readDemoStudentCourse(index)

  it('devolve a aba dos últimos 7 dias por padrão, com a turma do curso (§4.12)', async () => {
    const courseId = courseOf(0)
    const { status, body } = await call(`/me/performance/subjects?courseId=${courseId}`)
    expect(status).toBe(200)
    const subjects = performanceSubjectsSchema.parse(body)
    expect(subjects).toMatchObject({ courseId, period: '7d', classSize: 30 })
    expect(subjects.totals.answered).toBeGreaterThan(0)
    expect(subjects.disciplines.length).toBeGreaterThan(0)
  })

  it('trocar de curso reagrupa pelo edital, e a rosca não muda (§2.1 e §4.18)', async () => {
    const parse = async (courseId: string) =>
      performanceSubjectsSchema.parse(
        (await call(`/me/performance/subjects?courseId=${courseId}&period=30d`)).body,
      )
    const sectionsOf = (index: number) =>
      new Set(
        catalog.courses
          .find((course) => course.id === courseOf(index))
          ?.syllabus.map((section) => section.id),
      )
    const first = await parse(courseOf(0))
    const second = await parse(courseOf(1))
    expect(second.totals).toEqual(first.totals)
    expect(second.classSize).toBeLessThan(first.classSize)
    // As disciplinas são as seções do edital de cada curso.
    expect(first.disciplines.every((line) => sectionsOf(0).has(line.id))).toBe(true)
    expect(second.disciplines.every((line) => sectionsOf(1).has(line.id))).toBe(true)
    expect(second.disciplines.map((line) => line.name)).not.toContain('Direitos Humanos')
  })

  it('aceita o personalizado e recusa o período inválido', async () => {
    const courseId = courseOf(0)
    const custom = await call(
      `/me/performance/subjects?courseId=${courseId}&period=custom&from=2026-01-01&to=2026-01-02`,
    )
    expect(custom.status).toBe(200)
    expect(performanceSubjectsSchema.parse(custom.body)).toMatchObject({
      from: '2026-01-01',
      to: '2026-01-02',
      totals: { answered: 0, correct: 0 },
      disciplines: [],
    })
    for (const query of [
      'period=90d',
      'period=custom&from=2026-01-02',
      'period=custom&from=2026-01-02&to=2026-01-01',
    ]) {
      expect((await call(`/me/performance/subjects?courseId=${courseId}&${query}`)).status).toBe(
        400,
      )
    }
  })

  it('sem curso, sem turma e com os atalhos no catálogo inteiro (§4.15, D57)', async () => {
    const { status, body } = await call('/me/performance/subjects')
    const subjects = performanceSubjectsSchema.parse(body)
    const withCourse = performanceSubjectsSchema.parse(
      (await call(`/me/performance/subjects?courseId=${restoredCourseIds()[0]}`)).body,
    )

    expect(status).toBe(200)
    expect(subjects).toMatchObject({ courseId: null, classSize: 0 })
    const lines = subjects.disciplines.flatMap((line) => [line, ...line.topics])
    expect(lines.every((line) => line.percentile === null)).toBe(true)
    // Os números não mudam; os atalhos contam o catálogo inteiro.
    expect(subjects.totals).toEqual(withCourse.totals)
    const count = (data: typeof subjects) =>
      data.disciplines.reduce((total, line) => total + line.questionCount, 0)
    expect(count(subjects)).toBeGreaterThan(count(withCourse))
    // §4.20 (D68): sem curso, nenhum "Estudar assunto"; com curso, há.
    expect(lines.some((line) => line.hasLearn)).toBe(false)
    const courseLines = withCourse.disciplines.flatMap((line) => [line, ...line.topics])
    expect(courseLines.some((line) => line.hasLearn)).toBe(true)
  })

  it('recusa curso inválido, desconhecido ou fora dos cursos do aluno', async () => {
    expect((await call('/me/performance/subjects?courseId=abc')).status).toBe(400)
    expect(
      (await call('/me/performance/subjects?courseId=00000000-0000-4000-8000-000000000999')).status,
    ).toBe(404)
    const outside = catalog.courses.find((course) => !restoredCourseIds().includes(course.id))?.id
    if (!outside) throw new Error('a amostra precisa de um curso fora dos do aluno')
    expect((await call(`/me/performance/subjects?courseId=${outside}`)).status).toBe(422)
  })
})
