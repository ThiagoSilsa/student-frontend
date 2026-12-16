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
  getDemoWorld,
  parseStudyCatalog,
  readRawSeed,
  restoreDemoStudentState,
  setDemoWorld,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'
import { stubMemoryStorage } from '#/shared/mocks/storage.test-support'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  answerQuestionResultSchema,
  commentLikeResultSchema,
  myQuestionReportSchema,
  questionCommentListSchema,
  questionCommentViewSchema,
  questionFilterOptionsSchema,
  questionHistorySchema,
  questionListSchema,
} from '../schemas/questions.schema'
import { questionStatisticsSchema } from '#/shared/schemas/community.schema'
import { registerQuestionsMockRoutes } from './questions-mock.routes'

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
  registerQuestionsMockRoutes()
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
  clearAuthSession()
  resetMockRoutes()
})

async function call(endpoint: string, method = 'GET', body?: unknown) {
  const response = resolveMockResponse({ endpoint, method, body })
  return { status: response.status, body: (await response.json()) as Record<string, unknown> }
}

/** A primeira questão do curso, pela lista. */
async function firstQuestionId(): Promise<string> {
  const { body } = await call(`/questions?courseId=${angra}&limit=1`)
  return questionListSchema.parse(body).data[0].id
}

/** Um comentário da turma, de outro aluno. */
function crowdCommentId(): string {
  return getDemoWorld().comments[0].id
}

describe('GET /questions', () => {
  it('devolve a página do curso sem o gabarito, dentro do contrato', async () => {
    const { status, body } = await call(`/questions?courseId=${angra}&limit=5&offset=0`)
    const list = questionListSchema.parse(body)

    expect(status).toBe(200)
    expect(list.data).toHaveLength(5)
    expect(list.count).toBeGreaterThan(5)
    expect(list.data[0]).not.toHaveProperty('correctIndex')
  })

  it('a situação vale no instante do filtro: responder depois não muda a lista (§3.3)', async () => {
    const statusAt = new Date().toISOString()
    const endpoint = `/questions?courseId=${angra}&statuses=unanswered&statusAt=${statusAt}&limit=3`
    const before = questionListSchema.parse((await call(endpoint)).body)

    await call(`/questions/${before.data[0].id}/answers`, 'POST', {
      choiceIndex: 0,
      origin: 'questions',
    })
    const after = questionListSchema.parse((await call(endpoint)).body)
    const now = questionListSchema.parse(
      (await call(`/questions?courseId=${angra}&statuses=unanswered&limit=3`)).body,
    )

    expect(after.data.map((question) => question.id)).toEqual(
      before.data.map((question) => question.id),
    )
    expect(now.data.map((question) => question.id)).not.toContain(before.data[0].id)
  })

  it('aceita vários valores em cada filtro, com o nome repetido (§3.9 e §3.11)', async () => {
    const options = questionFilterOptionsSchema.parse(
      (await call(`/questions/filters?courseId=${angra}`)).body,
    )
    const [first, second] = options.disciplines
    const one = async (id: string) =>
      questionListSchema.parse(
        (await call(`/questions?courseId=${angra}&disciplineIds=${id}&limit=1`)).body,
      ).count
    const both = questionListSchema.parse(
      (
        await call(
          `/questions?courseId=${angra}&disciplineIds=${first.id}&disciplineIds=${second.id}&limit=1`,
        )
      ).body,
    )

    expect(both.count).toBe((await one(first.id)) + (await one(second.id)))
  })

  it('recusa um valor de filtro que não existe', async () => {
    const { status } = await call(`/questions?courseId=${angra}&statuses=wrong&statuses=nada`)

    expect(status).toBe(400)
  })

  it('sem curso, traz todas as questões do catálogo (§2.3, D57)', async () => {
    const { status, body } = await call('/questions?limit=1')
    const inSomeCourse = catalog.questions.filter((question) => question.courseIds.length > 0)

    expect(status).toBe(200)
    expect(questionListSchema.parse(body).count).toBe(inSomeCourse.length)
    expect(
      questionListSchema.parse((await call(`/questions?courseId=${angra}&limit=1`)).body).count,
    ).toBeLessThan(inSomeCourse.length)
  })

  it('sem curso, também para o aluno que deixou todos os cursos', async () => {
    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    expect((await call('/questions?limit=1')).status).toBe(200)
    expect((await call(`/questions?courseId=${angra}`)).status).toBe(422)
  })

  it('recusa curso inválido, desconhecido e fora dos cursos do aluno', async () => {
    const free = catalog.courses.find((course) => course.kind === 'free')

    expect((await call('/questions?courseId=abc')).status).toBe(400)
    expect((await call('/questions?courseId=00000000-0000-4000-8000-000000000000')).status).toBe(
      404,
    )
    expect((await call(`/questions?courseId=${free?.id}`)).status).toBe(422)
  })

  it('mostra a denúncia antiga resolvida com o selo de questão alterada (§9.3)', async () => {
    const resolved = getDemoWorld().questionReports.find((report) => report.status === 'resolved')
    const question = getDemoWorld().catalog.questions.find((q) => q.id === resolved?.questionId)
    const courseId = question?.courseIds.find((id) =>
      catalog.courses.slice(0, 2).some((c) => c.id === id),
    )
    const list = questionListSchema.parse(
      (await call(`/questions?courseId=${courseId}&topicIds=${question?.topicIds[0]}&limit=100`))
        .body,
    )

    expect(list.data.find((item) => item.id === question?.id)?.myReport).toMatchObject({
      status: 'resolved',
      changedSince: true,
    })
  })
})

describe('GET /questions/filters', () => {
  it('devolve as opções do curso', async () => {
    const { status, body } = await call(`/questions/filters?courseId=${angra}`)

    expect(status).toBe(200)
    expect(questionFilterOptionsSchema.parse(body).courseId).toBe(angra)
  })

  it('conta por faceta com os filtros em uso, e a lista de opções é a do curso (§3.14)', async () => {
    const full = questionFilterOptionsSchema.parse(
      (await call(`/questions/filters?courseId=${angra}`)).body,
    )
    const [first, second] = full.disciplines
    const faceted = questionFilterOptionsSchema.parse(
      (
        await call(
          `/questions/filters?courseId=${angra}&disciplineIds=${first.id}&difficulties=hard`,
        )
      ).body,
    )
    const count = async (query: string) =>
      questionListSchema.parse((await call(`/questions?courseId=${angra}&${query}&limit=1`)).body)
        .count

    // As opções não mudam; só os números.
    expect(faceted.topics.map((topic) => topic.id)).toEqual(full.topics.map((topic) => topic.id))
    expect(faceted.total).toBe(full.total)
    // A disciplina ignora a disciplina escolhida: conta as difíceis de cada uma.
    expect(faceted.disciplines.find((item) => item.id === second.id)?.count).toBe(
      await count(`disciplineIds=${second.id}&difficulties=hard`),
    )
    // A dificuldade ignora a dificuldade escolhida.
    expect(faceted.difficulties.find((item) => item.id === 'easy')?.count).toBe(
      await count(`disciplineIds=${first.id}&difficulties=easy`),
    )
    // Os assuntos de outra disciplina contam 0, e continuam na lista.
    const outside = faceted.topics.filter((topic) => topic.disciplineId === second.id)
    expect(outside.length).toBeGreaterThan(0)
    expect(outside.every((topic) => topic.count === 0)).toBe(true)
  })

  it('conta a situação no instante pedido (§3.3 e §3.14)', async () => {
    const { body } = await call(
      `/questions/filters?courseId=${angra}&statusAt=${encodeURIComponent('2000-01-01T00:00:00.000Z')}`,
    )
    const options = questionFilterOptionsSchema.parse(body)
    const status = (id: string) => options.statuses.find((item) => item.id === id)?.count

    expect(status('unanswered')).toBe(options.total)
    expect(status('answered')).toBe(0)
  })

  it('recusa um filtro com valor inválido, como a lista (§3.11)', async () => {
    expect((await call(`/questions/filters?courseId=${angra}&statuses=talvez`)).status).toBe(400)
  })

  it('sem curso, as opções e as contagens são as do catálogo inteiro (§2.3, D57)', async () => {
    const { status, body } = await call('/questions/filters')
    const options = questionFilterOptionsSchema.parse(body)
    const course = questionFilterOptionsSchema.parse(
      (await call(`/questions/filters?courseId=${angra}`)).body,
    )

    expect(status).toBe(200)
    expect(options.courseId).toBeNull()
    expect(options.total).toBe(
      catalog.questions.filter((question) => question.courseIds.length > 0).length,
    )
    expect(options.disciplines.length).toBeGreaterThanOrEqual(course.disciplines.length)
    // A disciplina conta a questão uma vez só (cursos e recorte, §4.4).
    const sum = options.disciplines.reduce((total, item) => total + item.count, 0)
    expect(sum).toBeGreaterThanOrEqual(options.total)
  })

  it('recusa curso inválido', async () => {
    expect((await call('/questions/filters?courseId=abc')).status).toBe(400)
  })
})

describe('"Meu curso" ou "Todas as questões" (regras de Questões, §3.16; D69)', () => {
  /** São Gonçalo, um dos cursos do aluno demo. */
  const saoGoncalo = () => {
    const course = catalog.courses.find((item) => item.shortName === 'GM São Gonçalo')
    if (!course) throw new Error('a amostra precisa de São Gonçalo')
    return course.id
  }
  const humanRights = () =>
    catalog.disciplines.find((item) => item.name === 'Direitos Humanos')?.id ?? ''

  it('com `scope=all`, a lista é o catálogo inteiro, com a trilha na vista do curso', async () => {
    const course = saoGoncalo()
    const mine = questionListSchema.parse(
      (await call(`/questions?courseId=${course}&limit=1`)).body,
    )
    const all = questionListSchema.parse(
      (
        await call(
          `/questions?courseId=${course}&scope=all&disciplineIds=${humanRights()}&limit=50`,
        )
      ).body,
    )
    const catalogOnly = questionListSchema.parse(
      (await call(`/questions?disciplineIds=${humanRights()}&limit=50`)).body,
    )

    expect(all.count).toBe(catalogOnly.count)
    expect(all.count).toBeGreaterThan(0)
    expect(
      questionListSchema.parse((await call(`/questions?courseId=${course}&scope=all&limit=1`)).body)
        .count,
    ).toBeGreaterThan(mine.count)
    // §4.18: o que o edital de São Gonçalo não cobre diz a disciplina do sistema.
    const outside = all.data.filter(
      (item) =>
        !catalog.questions.find((question) => question.id === item.id)?.courseIds.includes(course),
    )
    expect(outside.length).toBeGreaterThan(0)
    expect(outside.every((item) => item.discipline.name === 'Direitos Humanos')).toBe(true)
  })

  it('com `scope=all`, as opções são as do catálogo inteiro e dizem o escopo', async () => {
    const course = saoGoncalo()
    const all = questionFilterOptionsSchema.parse(
      (await call(`/questions/filters?courseId=${course}&scope=all`)).body,
    )
    const mine = questionFilterOptionsSchema.parse(
      (await call(`/questions/filters?courseId=${course}`)).body,
    )
    const none = questionFilterOptionsSchema.parse((await call('/questions/filters')).body)

    expect(all).toMatchObject({ courseId: course, scope: 'all', total: none.total })
    expect(all.disciplines).toEqual(none.disciplines)
    expect(all.disciplines.map((item) => item.id)).toContain(humanRights())
    expect(mine.scope).toBe('course')
    expect(mine.disciplines.map((item) => item.id)).not.toContain(humanRights())
    expect(none.scope).toBe('all')
  })

  it('sem curso, o escopo não muda nada; um escopo que não existe recusa', async () => {
    const plain = questionListSchema.parse((await call('/questions?limit=1')).body)
    const scoped = questionListSchema.parse((await call('/questions?scope=course&limit=1')).body)
    expect(scoped.count).toBe(plain.count)
    expect((await call(`/questions?courseId=${angra}&scope=x`)).status).toBe(400)
    expect((await call(`/questions/filters?courseId=${angra}&scope=x`)).status).toBe(400)
  })

  it('responder uma questão fora do curso grava a resposta, com os resumos dos cursos do aluno (§2.4)', async () => {
    const course = saoGoncalo()
    updateDemoStudent((state) => ({ ...state, activeCourseId: course }))
    const { data } = questionListSchema.parse(
      (
        await call(
          `/questions?courseId=${course}&scope=all&disciplineIds=${humanRights()}&limit=50`,
        )
      ).body,
    )
    const outside = data.find(
      (item) =>
        !catalog.questions.find((question) => question.id === item.id)?.courseIds.includes(course),
    )
    if (!outside) throw new Error('a amostra precisa de uma questão fora de São Gonçalo')
    const { status, body } = await call(`/questions/${outside.id}/answers`, 'POST', {
      choiceIndex: 0,
      origin: 'questions',
    })
    expect(status).toBe(201)
    // A regra de sempre (§5.4): os resumos dos cursos do aluno, também os de Angra.
    const { summaries } = answerQuestionResultSchema.parse(body).correction
    const question = catalog.questions.find((item) => item.id === outside.id)
    const expected = catalog.summaries.some(
      (summary) =>
        question?.topicIds.includes(summary.topicId) && summary.courseIds.includes(angra),
    )
    expect(summaries.length > 0).toBe(expected)
  })
})

describe('POST /questions/:id/answers', () => {
  it('grava a resposta e devolve a correção; o histórico e a estatística a mostram (§4.5, §7 e §8)', async () => {
    const id = await firstQuestionId()
    const statsBefore = questionStatisticsSchema.parse((await call(`/questions/${id}/stats`)).body)

    const { status, body } = await call(`/questions/${id}/answers`, 'POST', {
      choiceIndex: 1,
      origin: 'questions',
    })
    const result = answerQuestionResultSchema.parse(body)
    const history = questionHistorySchema.parse((await call(`/questions/${id}/history`)).body)
    const stats = questionStatisticsSchema.parse((await call(`/questions/${id}/stats`)).body)

    expect(status).toBe(201)
    expect(result.answer.correct).toBe(result.correction.correctIndex === 1)
    expect(history.answers[0]).toEqual(result.answer)
    expect(stats.totalAnswers).toBe(statsBefore.totalAnswers + 1)
  })

  it('a correção traz os resumos da questão, os do assunto principal primeiro (§5.4)', async () => {
    const question = catalog.questions.find((item) => item.code === 100032)
    if (!question) throw new Error('a amostra precisa da #100032')
    const { body } = await call(`/questions/${question.id}/answers`, 'POST', {
      choiceIndex: 0,
      origin: 'questions',
    })
    const { summaries } = answerQuestionResultSchema.parse(body).correction
    expect(summaries.length).toBeGreaterThanOrEqual(2)
    const topicOf = (id: string) => catalog.summaries.find((item) => item.id === id)?.topicId
    expect(topicOf(summaries[0].id)).toBe(question.topicIds[0])
    expect(summaries.map((item) => topicOf(item.id))).toContain(question.topicIds[1])
  })

  it('o aluno sem curso recebe a correção sem resumos (§5.5, D65)', async () => {
    const question = catalog.questions.find((item) => item.code === 100032)
    if (!question) throw new Error('a amostra precisa da #100032')
    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    const { status, body } = await call(`/questions/${question.id}/answers`, 'POST', {
      choiceIndex: 0,
      origin: 'questions',
    })
    expect(status).toBe(201)
    expect(answerQuestionResultSchema.parse(body).correction.summaries).toEqual([])
  })

  it('recusa corpo inválido, questão desconhecida e alternativa que não existe', async () => {
    const id = await firstQuestionId()

    expect((await call(`/questions/${id}/answers`, 'POST', { choiceIndex: -1 })).status).toBe(400)
    expect(
      (
        await call('/questions/00000000-0000-4000-8000-000000000000/answers', 'POST', {
          choiceIndex: 0,
          origin: 'questions',
        })
      ).status,
    ).toBe(404)
    expect(
      (await call(`/questions/${id}/answers`, 'POST', { choiceIndex: 7, origin: 'questions' })).body
        .code,
    ).toBe('ALTERNATIVA_INEXISTENTE')
  })
})

describe('comentários', () => {
  it('comenta e o comentário aparece no topo, marcado como do aluno (§6.1 e §6.2)', async () => {
    const id = await firstQuestionId()

    const created = await call(`/questions/${id}/comments`, 'POST', { text: '  Ótima questão.  ' })
    const list = questionCommentListSchema.parse((await call(`/questions/${id}/comments`)).body)

    expect(created.status).toBe(201)
    expect(questionCommentViewSchema.parse(created.body)).toMatchObject({
      text: 'Ótima questão.',
      mine: true,
    })
    expect(list.data[0].id).toBe(created.body.id)
  })

  it('recusa comentário vazio ou longo demais', async () => {
    const id = await firstQuestionId()

    expect((await call(`/questions/${id}/comments`, 'POST', { text: '   ' })).status).toBe(400)
    expect(
      (await call(`/questions/${id}/comments`, 'POST', { text: 'a'.repeat(1001) })).status,
    ).toBe(400)
  })

  it('curte e descurte o comentário de outro aluno (§6.3)', async () => {
    const commentId = crowdCommentId()

    const liked = commentLikeResultSchema.parse(
      (await call(`/comments/${commentId}/like`, 'POST')).body,
    )
    const unliked = commentLikeResultSchema.parse(
      (await call(`/comments/${commentId}/like`, 'POST')).body,
    )

    expect(liked.liked).toBe(true)
    expect(unliked).toMatchObject({ liked: false, likes: liked.likes - 1 })
  })

  it('não curte nem denuncia o próprio comentário', async () => {
    const id = await firstQuestionId()
    const created = await call(`/questions/${id}/comments`, 'POST', { text: 'Meu.' })

    expect((await call(`/comments/${String(created.body.id)}/like`, 'POST')).body.code).toBe(
      'COMENTARIO_PROPRIO',
    )
    expect((await call(`/comments/${String(created.body.id)}/report`, 'POST')).status).toBe(422)
  })

  it('denuncia uma vez só (§6.4)', async () => {
    const commentId = crowdCommentId()

    const first = await call(`/comments/${commentId}/report`, 'POST')
    const second = await call(`/comments/${commentId}/report`, 'POST')

    expect(questionCommentViewSchema.parse(first.body).reportedByMe).toBe(true)
    expect(second.status).toBe(409)
    expect(
      (await call('/comments/00000000-0000-4000-8000-000000000000/report', 'POST')).status,
    ).toBe(404)
  })
})

describe('POST /questions/:id/reports', () => {
  it('abre uma denúncia por vez e pede explicação em "outro" (§9.1 e §9.2)', async () => {
    const id = await firstQuestionId()

    const missingText = await call(`/questions/${id}/reports`, 'POST', { type: 'other', text: ' ' })
    const created = await call(`/questions/${id}/reports`, 'POST', {
      type: 'wrong_answer',
      text: '',
    })
    const again = await call(`/questions/${id}/reports`, 'POST', { type: 'outdated', text: '' })
    const list = questionListSchema.parse((await call(`/questions?courseId=${angra}&limit=1`)).body)

    expect(missingText.status).toBe(400)
    expect(created.status).toBe(201)
    expect(myQuestionReportSchema.parse(created.body)).toMatchObject({
      status: 'open',
      changedSince: false,
    })
    expect(again.body.code).toBe('DENUNCIA_JA_ABERTA')
    expect(list.data[0].myReport?.id).toBe(created.body.id)
  })

  it('recusa questão desconhecida', async () => {
    expect(
      (
        await call('/questions/00000000-0000-4000-8000-000000000000/reports', 'POST', {
          type: 'outdated',
          text: '',
        })
      ).status,
    ).toBe(404)
  })
})
