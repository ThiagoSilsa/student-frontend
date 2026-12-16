import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { clearAuthSession, setAuthSession } from '#/shared/lib/auth-storage'
import { addCivilDays, brasiliaWeekKey } from '#/shared/lib/brasilia-week.lib'
import { buildWeeklyErrorNotebook } from '#/shared/lib/weekly-error-notebook.lib'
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
  readDemoStudent,
  readRawSeed,
  restoreDemoStudentState,
  setDemoWorld,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'
import { stubMemoryStorage } from '#/shared/mocks/storage.test-support'
import {
  notebookDetailSchema,
  notebookListSchema,
  notebookViewSchema,
  questionNotebooksSchema,
} from '#/shared/schemas/notebook.schema'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'
import { notebookErrorsSchema } from '#/features/notebooks/schemas/notebook-errors.schema'

import { registerQuestionsMockRoutes } from '#/features/questions/mock/questions-mock.routes'
import { registerNotebooksMockRoutes } from '#/features/notebooks/mock/notebooks-mock.routes'
import { weeklyNotebookId } from '#/features/notebooks/mock/notebooks-mock.lib'

/*
  As rotas de Cadernos com as de Questões registradas, como no app: o caderno
  por filtro pede as questões a Questões, e a resolução pede as do caderno a
  Cadernos, pelo mecanismo. O teste junta as duas features, por isso fica em
  `app/mocks`, ao lado de quem as registra (`domain-mocks.ts`, direção app →
  feature): uma feature não importa outra, nem nos testes.
*/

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
  registerNotebooksMockRoutes()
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
  return {
    status: response.status,
    body: (text ? JSON.parse(text) : null) as Record<string, unknown>,
  }
}

/** Cria um caderno com as questões difíceis do curso. */
async function createHardNotebook(name = 'Difíceis') {
  const { status, body } = await call('/notebooks', 'POST', {
    source: 'filters',
    name,
    courseId: angra,
    filters: { difficulties: ['hard'] },
  })
  expect(status).toBe(201)
  return notebookViewSchema.parse(body)
}

describe('GET /notebooks', () => {
  it('traz os cadernos de erros das semanas fechadas do histórico (regras de Cadernos, §5)', async () => {
    const { status, body } = await call('/notebooks')
    const list = notebookListSchema.parse(body)
    const lastWeek = addCivilDays(brasiliaWeekKey(new Date()), -7)
    const expected = buildWeeklyErrorNotebook(getDemoWorld().history.questionAnswers, lastWeek)

    expect(status).toBe(200)
    expect(list.currentWeek.weekStart).toBe(brasiliaWeekKey(new Date()))
    const weekly = list.data.find((notebook) => notebook.weekStart === lastWeek)
    expect(weekly?.kind).toBe('weekly_errors')
    expect(weekly?.questionCount).toBe(expected?.questionIds.length)
    expect(weekly?.progress.answered).toBe(0)
  })

  it('entrega antes o simulado vencido na semana fechada: o erro dele entra no caderno dela', async () => {
    const lastWeek = addCivilDays(brasiliaWeekKey(new Date()), -7)
    const before = buildWeeklyErrorNotebook(getDemoWorld().history.questionAnswers, lastWeek)
    const exam = getDemoWorld().mockExams.find((item) => item.courseId === angra)
    if (!exam) throw new Error('simulado ausente')
    const fresh = exam.questionIds
      .map((id) => catalog.questions.find((question) => question.id === id))
      .find((question) => question && !before?.questionIds.includes(question.id))
    if (!fresh) throw new Error('questão fora do caderno ausente')
    // Começou no domingo às 22h de Brasília (segunda 01:00Z) e venceu às 23h.
    const sunday = addCivilDays(lastWeek, 6)
    updateDemoStudent((state) => ({
      ...state,
      mockExamDrafts: [
        {
          id: '00000000-0000-4000-8000-0000000000d1',
          mockExamId: exam.id,
          courseId: exam.courseId,
          startedAt: `${addCivilDays(sunday, 1)}T01:00:00.000Z`,
          expiresAt: `${addCivilDays(sunday, 1)}T02:00:00.000Z`,
          choices: [
            {
              questionId: fresh.id,
              choiceIndex: (fresh.correctIndex + 1) % fresh.alternatives.length,
            },
          ],
        },
      ],
    }))

    const list = notebookListSchema.parse((await call('/notebooks')).body)
    const weekly = list.data.find((notebook) => notebook.weekStart === lastWeek)
    expect(weekly?.questionCount).toBe((before?.questionIds.length ?? 0) + 1)
    expect(readDemoStudent().mockExamDrafts).toEqual([])
  })

  it('filtra pelo tipo', async () => {
    await createHardNotebook()
    const { body } = await call('/notebooks?kind=custom')

    expect(notebookListSchema.parse(body).data.map((notebook) => notebook.kind)).toEqual(['custom'])
  })
})

describe('POST /notebooks', () => {
  it('por filtro grava as questões que o filtro traz agora, na ordem do código (§3.1)', async () => {
    const notebook = await createHardNotebook()
    const detail = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)
    const hard = catalog.questions
      .filter((question) => question.courseIds.includes(angra) && question.difficulty === 'hard')
      .sort((a, b) => a.code - b.code)
      .map((question) => question.id)

    expect(detail.questionIds).toEqual(hard)
    expect(detail).toMatchObject({ source: 'filters', course: { id: angra }, nextPosition: 1 })
  })

  it('por filtro sem curso, grava as questões do catálogo inteiro e o curso vazio (§5.11, D57)', async () => {
    const hard = catalog.questions
      .filter((question) => question.courseIds.length > 0 && question.difficulty === 'hard')
      .sort((a, b) => a.code - b.code)
      .map((question) => question.id)
    for (const courseId of [null, undefined]) {
      const { status, body } = await call('/notebooks', 'POST', {
        source: 'filters',
        name: 'Difíceis de tudo',
        ...(courseId === null ? { courseId } : {}),
        filters: { difficulties: ['hard'] },
      })
      expect(status).toBe(201)
      const notebook = notebookViewSchema.parse(body)
      expect(notebook.course).toBeNull()
      const detail = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)
      expect(detail.questionIds).toEqual(hard)
    }
  })

  it('por filtro com vários valores, grava as listas e junta os valores (§3.1; Questões, §3.9)', async () => {
    const { status, body } = await call('/notebooks', 'POST', {
      source: 'filters',
      name: 'Fáceis e difíceis',
      courseId: angra,
      filters: { difficulties: ['easy', 'hard'] },
    })
    const notebook = notebookViewSchema.parse(body)
    const expected = catalog.questions.filter(
      (question) => question.courseIds.includes(angra) && question.difficulty !== 'medium',
    )

    expect(status).toBe(201)
    expect(notebook.questionCount).toBe(expected.length)
    expect(readDemoStudent().notebooks.find((item) => item.id === notebook.id)?.filters).toEqual({
      difficulties: ['easy', 'hard'],
    })
  })

  it('aceita o envio no formato de antes da D36, um valor no nome do singular', async () => {
    const { status, body } = await call('/notebooks', 'POST', {
      source: 'filters',
      name: 'Formato antigo',
      courseId: angra,
      filters: { difficulty: 'hard' },
    })
    const notebook = notebookViewSchema.parse(body)

    expect(status).toBe(201)
    expect(readDemoStudent().notebooks.find((item) => item.id === notebook.id)?.filters).toEqual({
      difficulties: ['hard'],
    })
  })

  it('por filtro de status, usa o instante da lista: a resposta dada depois não muda o caderno', async () => {
    const listedAt = new Date(Date.now() - 60_000).toISOString()
    const answered = new Set(
      getDemoWorld().history.questionAnswers.map((answer) => answer.questionId),
    )
    const fresh = catalog.questions.find(
      (question) => question.courseIds.includes(angra) && !answered.has(question.id),
    )
    if (!fresh) throw new Error('questão sem resposta ausente')
    const answer = await call(`/questions/${fresh.id}/answers`, 'POST', {
      choiceIndex: fresh.correctIndex,
      origin: 'questions',
    })
    expect(answer.status).toBe(201)

    const create = (statusAt?: string) =>
      call('/notebooks', 'POST', {
        source: 'filters',
        name: 'Não respondidas',
        courseId: angra,
        filters: { statuses: ['unanswered'] },
        ...(statusAt ? { statusAt } : {}),
      })
    const atList = notebookViewSchema.parse((await create(listedAt)).body)
    const atNow = notebookViewSchema.parse((await create()).body)
    expect(atList.questionCount).toBe(atNow.questionCount + 1)
  })

  it('cria vazio ou já com a questão (§3.2 e §3.4)', async () => {
    const question = catalog.questions[0].id
    const empty = await call('/notebooks', 'POST', {
      source: 'manual',
      name: '  Vazio  ',
      questionIds: [],
    })
    const withQuestion = await call('/notebooks', 'POST', {
      source: 'manual',
      name: 'Com uma',
      questionIds: [question, question],
    })

    expect(notebookViewSchema.parse(empty.body)).toMatchObject({ name: 'Vazio', questionCount: 0 })
    expect(notebookViewSchema.parse(withQuestion.body).questionCount).toBe(1)
  })

  it('recusa filtro sem questão, chave que não é filtro, curso de fora e nome vazio', async () => {
    const none = await call('/notebooks', 'POST', {
      source: 'filters',
      name: 'Nada',
      courseId: angra,
      filters: { years: ['1900'] },
    })
    const reserved = await call('/notebooks', 'POST', {
      source: 'filters',
      name: 'Truque',
      courseId: angra,
      filters: { notebookId: weeklyNotebookId('2026-12-07') },
    })
    const free = catalog.courses.find((course) => course.kind === 'free')?.id
    const outside = await call('/notebooks', 'POST', {
      source: 'filters',
      name: 'Fora',
      courseId: free,
      filters: {},
    })
    const blank = await call('/notebooks', 'POST', {
      source: 'manual',
      name: '   ',
      questionIds: [],
    })

    expect(none.status).toBe(422)
    expect(none.body.code).toBe('CADERNO_SEM_QUESTOES')
    expect(reserved.status).toBe(400)
    expect(outside.body.code).toBe('CURSO_FORA_DOS_CURSOS_DO_ALUNO')
    expect(blank.status).toBe(400)
  })
})

describe('resolver o caderno', () => {
  it('GET /questions?notebookId= traz as questões na ordem do caderno, sem gabarito (Questões, §4.8)', async () => {
    const notebook = await createHardNotebook()
    const detail = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)
    const { status, body } = await call(`/questions?notebookId=${notebook.id}&limit=500`)

    expect(status).toBe(200)
    expect((body.data as { id: string }[]).map((question) => question.id)).toEqual(
      detail.questionIds,
    )
    expect(body.data as object[]).not.toContainEqual(expect.objectContaining({ correctIndex: 0 }))
    expect((await call(`/questions?notebookId=${weeklyNotebookId('1999-01-04')}`)).status).toBe(404)
  })

  it('com o curso, a trilha diz a disciplina do edital dele (Questões, §4.17; Cadernos, §5.12)', async () => {
    const tortura = catalog.topics.find((topic) => topic.name.startsWith('Lei 9.455'))
    const saoGoncalo = catalog.courses.find((course) => course.shortName === 'GM São Gonçalo')
    const question = catalog.questions.find(
      (item) => item.topicIds[0] === tortura?.id && item.courseIds.includes(saoGoncalo?.id ?? ''),
    )
    if (!question || !saoGoncalo) throw new Error('a amostra precisa da Tortura em São Gonçalo')
    const created = await call('/notebooks', 'POST', {
      source: 'manual',
      name: 'Tortura',
      questionIds: [question.id],
    })
    expect(created.status).toBe(201)
    const notebook = notebookViewSchema.parse(created.body)
    const trail = async (query: string) => {
      const { body } = await call(`/questions?notebookId=${notebook.id}${query}`)
      return (body.data as { discipline: { name: string } }[])[0].discipline.name
    }

    expect(await trail(`&courseId=${saoGoncalo.id}`)).toBe('Legislação Extravagante')
    expect(await trail(`&courseId=${angra}`)).toBe('Direitos Humanos')
    expect(await trail('')).toBe('Direitos Humanos')
    expect((await call(`/questions?notebookId=${notebook.id}&courseId=x`)).status).toBe(400)
  })

  it('a resposta no caderno leva o caderno e avança o progresso (§4.3 e §4.4)', async () => {
    const notebook = await createHardNotebook()
    const detail = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)
    const first = catalog.questions.find((question) => question.id === detail.questionIds[0])
    if (!first) throw new Error('questão ausente')

    const answered = await call(`/questions/${first.id}/answers`, 'POST', {
      choiceIndex: first.correctIndex,
      origin: 'notebook',
      notebookId: notebook.id,
    })
    const after = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)

    expect(answered.status).toBe(201)
    expect(answered.body.answer).toMatchObject({ origin: 'notebook', notebookId: notebook.id })
    expect(after.progress).toEqual({ answered: 1, correct: 1, wrong: 0 })
    expect(after.nextPosition).toBe(2)
  })

  it('recusa a resposta de caderno sem o caderno, ou com questão de fora (§4.8)', async () => {
    const notebook = await createHardNotebook()
    const detail = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)
    const outside = catalog.questions.find((question) => !detail.questionIds.includes(question.id))
    if (!outside) throw new Error('questão ausente')

    const missing = await call(`/questions/${outside.id}/answers`, 'POST', {
      choiceIndex: 0,
      origin: 'notebook',
    })
    const foreign = await call(`/questions/${outside.id}/answers`, 'POST', {
      choiceIndex: 0,
      origin: 'notebook',
      notebookId: notebook.id,
    })

    expect(missing.status).toBe(400)
    expect(foreign.status).toBe(422)
    expect(foreign.body.code).toBe('QUESTAO_FORA_DO_CADERNO')
  })

  it('reiniciar zera o progresso e o histórico fica (§4.5)', async () => {
    const notebook = await createHardNotebook()
    const detail = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)
    const questionId = detail.questionIds[0]
    await call(`/questions/${questionId}/answers`, 'POST', {
      choiceIndex: 0,
      origin: 'notebook',
      notebookId: notebook.id,
    })

    const reset = notebookViewSchema.parse(
      (await call(`/notebooks/${notebook.id}/reset`, 'POST')).body,
    )
    const history = await call(`/questions/${questionId}/history`)

    expect(reset.progress.answered).toBe(0)
    expect(reset.resetAt).not.toBeNull()
    expect((history.body.answers as unknown[]).length).toBeGreaterThan(0)
  })
})

describe('organizar', () => {
  it('renomeia e apaga o caderno do aluno (§3.3)', async () => {
    const notebook = await createHardNotebook()

    const renamed = await call(`/notebooks/${notebook.id}`, 'PATCH', { name: 'Novo nome' })
    const deleted = await call(`/notebooks/${notebook.id}`, 'DELETE')

    expect(notebookViewSchema.parse(renamed.body).name).toBe('Novo nome')
    expect(deleted.status).toBe(204)
    expect((await call(`/notebooks/${notebook.id}`)).status).toBe(404)
  })

  it('o caderno de erros não se renomeia, não se apaga e não recebe questão, mas reinicia (§2.2)', async () => {
    const list = notebookListSchema.parse((await call('/notebooks?kind=weekly_errors')).body)
    const weekly = list.data[0]
    const question = catalog.questions[0].id

    expect((await call(`/notebooks/${weekly.id}`, 'PATCH', { name: 'X' })).status).toBe(422)
    expect((await call(`/notebooks/${weekly.id}`, 'DELETE')).status).toBe(422)
    expect(
      (await call(`/notebooks/${weekly.id}/questions`, 'POST', { questionId: question })).body.code,
    ).toBe('CADERNO_SOMENTE_LEITURA')
    expect((await call(`/notebooks/${weekly.id}/reset`, 'POST')).status).toBe(200)
  })

  it('acrescenta e tira a questão, e diz quais cadernos a têm (§3.4)', async () => {
    const created = await call('/notebooks', 'POST', {
      source: 'manual',
      name: 'Manual',
      questionIds: [],
    })
    const notebook = notebookViewSchema.parse(created.body)
    const question = catalog.questions[0].id

    const added = await call(`/notebooks/${notebook.id}/questions`, 'POST', {
      questionId: question,
    })
    const again = await call(`/notebooks/${notebook.id}/questions`, 'POST', {
      questionId: question,
    })
    const containing = questionNotebooksSchema.parse(
      (await call(`/questions/${question}/notebooks`)).body,
    )
    const removed = await call(`/notebooks/${notebook.id}/questions/${question}`, 'DELETE')
    const gone = await call(`/notebooks/${notebook.id}/questions/${question}`, 'DELETE')

    expect(notebookViewSchema.parse(added.body).questionCount).toBe(1)
    expect(again.status).toBe(409)
    expect(containing.notebookIds).toEqual([notebook.id])
    expect(notebookViewSchema.parse(removed.body).questionCount).toBe(0)
    expect(gone.status).toBe(404)
  })
})

describe('o caderno de erros (regras de Cadernos, §5.7 a §5.9 e §6.5)', () => {
  /** O caderno de erros da semana passada, do histórico fabricado. */
  async function lastWeekNotebook() {
    const list = notebookListSchema.parse((await call('/notebooks?kind=weekly_errors')).body)
    const weekly = list.data[0]
    if (!weekly) throw new Error('caderno de erros ausente')
    return weekly
  }

  it('GET /notebooks/:id/errors traz as questões da mais errada à menos errada', async () => {
    const weekly = await lastWeekNotebook()
    const { status, body } = await call(`/notebooks/${weekly.id}/errors?courseId=${angra}`)
    const errors = notebookErrorsSchema.parse(body)

    expect(status).toBe(200)
    expect(errors.count).toBe(weekly.questionCount)
    expect(errors.data.map((item) => item.position).sort((a, b) => a - b)).toEqual(
      Array.from({ length: weekly.questionCount }, (_, index) => index + 1),
    )
    for (const [index, item] of errors.data.entries()) {
      expect(item.errorCount).toBeGreaterThan(0)
      const next = errors.data[index + 1]
      if (next) expect(item.errorCount).toBeGreaterThanOrEqual(next.errorCount)
    }
    expect(errors.data.filter((item) => item.recovered)).toHaveLength(weekly.recoveredCount ?? -1)
  })

  it('acertar a questão em Questões a recupera, no caderno e na lista', async () => {
    const weekly = await lastWeekNotebook()
    const errors = notebookErrorsSchema.parse(
      (await call(`/notebooks/${weekly.id}/errors?courseId=${angra}`)).body,
    )
    const pending = errors.data.find((item) => !item.recovered)
    const question = catalog.questions.find((item) => item.id === pending?.questionId)
    if (!pending || !question) throw new Error('questão não recuperada ausente')

    await call(`/questions/${question.id}/answers`, 'POST', {
      choiceIndex: question.correctIndex,
      origin: 'questions',
    })
    const after = notebookDetailSchema.parse((await call(`/notebooks/${weekly.id}`)).body)
    const again = notebookErrorsSchema.parse(
      (await call(`/notebooks/${weekly.id}/errors?courseId=${angra}`)).body,
    )

    expect(after.recoveredCount).toBe((weekly.recoveredCount ?? 0) + 1)
    expect(after.progress.answered).toBe(weekly.progress.answered)
    expect(again.data.find((item) => item.questionId === question.id)?.recovered).toBe(true)
  })

  it('recusa o caderno do aluno, o caderno que não existe e o curso de fora', async () => {
    const notebook = await createHardNotebook()
    const weekly = await lastWeekNotebook()

    expect((await call(`/notebooks/${notebook.id}/errors`)).body.code).toBe(
      'CADERNO_NAO_E_DE_ERROS',
    )
    expect((await call(`/notebooks/${weeklyNotebookId('1999-01-04')}/errors`)).status).toBe(404)
    const foreign = catalog.courses.find(
      (course) => !readDemoStudent().courseIds.includes(course.id),
    )
    if (foreign) {
      expect((await call(`/notebooks/${weekly.id}/errors?courseId=${foreign.id}`)).status).toBe(422)
    }
    // Sem curso, o assunto conta no catálogo inteiro (§5.11, D57).
    const noCourse = notebookErrorsSchema.parse((await call(`/notebooks/${weekly.id}/errors`)).body)
    expect(noCourse.data.every((item) => item.topic.questionCount > 0)).toBe(true)
  })

  it('GET /questions?notebookId=&questionId= traz só aquela questão do caderno (Questões, §4.15)', async () => {
    const notebook = await createHardNotebook()
    const detail = notebookDetailSchema.parse((await call(`/notebooks/${notebook.id}`)).body)
    const second = detail.questionIds[1]
    const outside = catalog.questions.find((question) => !detail.questionIds.includes(question.id))
    if (!second || !outside) throw new Error('questões ausentes')

    const only = await call(`/questions?notebookId=${notebook.id}&questionId=${second}`)
    const foreign = await call(`/questions?notebookId=${notebook.id}&questionId=${outside.id}`)

    expect(only.status).toBe(200)
    expect((only.body.data as { id: string }[]).map((question) => question.id)).toEqual([second])
    expect(only.body.count).toBe(1)
    expect(foreign.status).toBe(422)
    expect(foreign.body.code).toBe('QUESTAO_FORA_DO_CADERNO')
  })
})
