// Mocks
import {
  jsonResponse,
  mockRoute,
  noContentResponse,
  readMockBody,
  realNowIso,
  registerMockRoutes,
  resolveMockBody,
} from '#/shared/mocks'
import {
  getDemoWorld,
  readDemoActivity,
  readDemoStudent,
  settleExpiredMockExamDrafts,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'

// Lib
import { currentWeekErrors } from '#/shared/lib/weekly-error-notebook.lib'
import { randomUuid } from '#/shared/lib/uuid'
import { appendQuestionFilterQuery } from '#/shared/lib/question-filter-lists.lib'

// Schemas
import {
  NOTEBOOK_MAX_QUESTIONS,
  addNotebookQuestionPayloadSchema,
  createNotebookPayloadSchema,
  notebookKindSchema,
  renameNotebookPayloadSchema,
} from '#/shared/schemas/notebook.schema'

// Local
import {
  allNotebookSources,
  appendQuestions,
  findNotebookSource,
  rankNotebookErrors,
  toNotebookDetail,
  toNotebookView,
} from './notebooks-mock.lib'
import type { NotebookSourceData } from './notebooks-mock.lib'

// Types
import type { NotebookRecord } from '#/shared/types/notebook.types'

/*
  As rotas de Cadernos (regras de Cadernos; ADR 0004). São o contrato do
  `student-backend` (ADR 0001, decisão 4). Os cadernos de erros das semanas
  fechadas são derivados do histórico na leitura (ADR 0004, decisão 4); os
  cadernos do aluno e os reinícios vão para o store do aluno demo.

  `GET /notebooks/:id` devolve o corpo, e não a `Response`, para Questões
  pedir as questões do caderno pelo mecanismo (`resolveMockBody`), sem
  importar esta feature.
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

/** O instante real: fecha as semanas e data as escritas. */
function now(): Date {
  return new Date(realNowIso())
}

/**
 * As respostas do aluno, com os simulados vencidos já entregues no prazo
 * (regras de Simulados, §4.5): a entrega atrasada não muda semana fechada.
 */
function answers() {
  settleExpiredMockExamDrafts(now())
  return readDemoActivity().questionAnswers
}

/** Os cadernos do aluno, dos dois tipos, no instante. */
function sources(): NotebookSourceData[] {
  return allNotebookSources(readDemoStudent().notebooks, answers(), now())
}

/** O que a vista precisa além do caderno. */
function viewContext() {
  return {
    answers: answers(),
    resets: readDemoStudent().notebookResets,
    courses: getDemoWorld().catalog.courses,
  }
}

/** O caderno do aluno (não o de erros) de um id, ou a recusa. */
function findCustom(notebookId: string): NotebookRecord | Response {
  const source = findNotebookSource(sources(), notebookId)
  if (!source) return refuse('CADERNO_NAO_ENCONTRADO', 404)
  if (source.kind !== 'custom') return refuse('CADERNO_SOMENTE_LEITURA', 422)
  return source.record
}

/** Troca um caderno do aluno no store e devolve a vista dele. */
function saveCustom(record: NotebookRecord): Response {
  updateDemoStudent((state) => ({
    ...state,
    notebooks: state.notebooks.map((item) => (item.id === record.id ? record : item)),
  }))
  return jsonResponse(toNotebookView({ source: { kind: 'custom', record }, ...viewContext() }))
}

/**
 * As questões que os filtros trazem agora, no curso (regras de Cadernos,
 * §3.1), pedidas a Questões pelo mecanismo, com cada filtro em lista (regras
 * de Questões, §3.11). O envio só chega aqui com nomes de filtro: o schema
 * recusa o resto.
 */
function questionsOfFilters(
  courseId: string | null,
  filters: Record<string, string[]>,
  statusAt: string | undefined,
): string[] | null {
  // O instante da lista do aluno, nunca no futuro.
  const current = realNowIso()
  const at = statusAt && Date.parse(statusAt) < Date.parse(current) ? statusAt : current
  // §5.11: sem curso, a lista de Questões sem curso, o catálogo inteiro (D57).
  const query = new URLSearchParams({ statusAt: at, all: 'true' })
  if (courseId !== null) query.set('courseId', courseId)
  appendQuestionFilterQuery(query, filters)
  try {
    const page = resolveMockBody<{ data: { id: string }[] }>({ endpoint: `/questions?${query}` })
    return page.data.map((question) => question.id)
  } catch {
    // A consulta recusada (curso de fora, filtro inválido) não cria caderno.
    return null
  }
}

/**
 * O curso, se for um dos cursos do aluno (regras de cursos e recorte, §5.2);
 * sem curso, nada a recusar (§5.11).
 */
function refuseCourse(courseId: string | null): Response | null {
  if (courseId === null) return null
  if (!getDemoWorld().catalog.courses.some((course) => course.id === courseId)) {
    return refuse('CURSO_NAO_ENCONTRADO', 404)
  }
  if (!readDemoStudent().courseIds.includes(courseId)) {
    return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
  }
  return null
}

/** A questão existe no catálogo? */
function questionExists(questionId: string): boolean {
  return getDemoWorld().catalog.questions.some((question) => question.id === questionId)
}

/** Registra as rotas de Cadernos no router de mocks. */
export function registerNotebooksMockRoutes(): void {
  registerMockRoutes([
    // §6.1: os cadernos dos dois tipos e os erros da semana em andamento.
    mockRoute('GET', '/notebooks', ({ query }) => {
      const kind = notebookKindSchema.safeParse(query.get('kind') ?? undefined)
      const context = viewContext()
      const data = sources()
        .filter((source) => !kind.success || source.kind === kind.data)
        .map((source) => toNotebookView({ source, ...context }))
      return jsonResponse({
        data,
        count: data.length,
        currentWeek: currentWeekErrors(context.answers, now()),
      })
    }),

    // §4: o caderno com as questões, na ordem dele (o corpo, para Questões).
    mockRoute('GET', '/notebooks/:id', ({ params }) => {
      const source = findNotebookSource(sources(), params.id)
      if (!source) return refuse('CADERNO_NAO_ENCONTRADO', 404)
      return toNotebookDetail({ source, ...viewContext() })
    }),

    // §5.7: as questões do caderno de erros, da mais errada à menos errada,
    // com quantas questões do curso pedido têm o assunto de cada uma (§5.9);
    // sem curso, do catálogo inteiro (§5.11).
    mockRoute('GET', '/notebooks/:id/errors', ({ params, query }) => {
      const source = findNotebookSource(sources(), params.id)
      if (!source) return refuse('CADERNO_NAO_ENCONTRADO', 404)
      if (source.kind !== 'weekly_errors') return refuse('CADERNO_NAO_E_DE_ERROS', 422)
      const courseId = query.get('courseId')
      const courseRefusal = refuseCourse(courseId)
      if (courseRefusal) return courseRefusal
      const data = rankNotebookErrors({
        content: source.content,
        answers: answers(),
        catalog: getDemoWorld().catalog,
        courseId,
      })
      return jsonResponse({ notebookId: params.id, data, count: data.length })
    }),

    // §3.1 e §3.2: criar por filtro ou vazio (ou já com questões, §3.4).
    mockRoute('POST', '/notebooks', ({ body }) => {
      const parsed = createNotebookPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const payload = parsed.data

      let questionIds: string[]
      if (payload.source === 'filters') {
        const courseRefusal = refuseCourse(payload.courseId)
        if (courseRefusal) return courseRefusal
        const found = questionsOfFilters(payload.courseId, payload.filters, payload.statusAt)
        if (!found) return refuse('VALIDATION_ERROR', 400)
        if (found.length === 0 || found.length > NOTEBOOK_MAX_QUESTIONS) {
          return refuse('CADERNO_SEM_QUESTOES', 422)
        }
        questionIds = found
      } else {
        if (!payload.questionIds.every(questionExists)) {
          return refuse('QUESTAO_NAO_ENCONTRADA', 404)
        }
        questionIds = appendQuestions([], payload.questionIds)
      }

      const at = realNowIso()
      const record: NotebookRecord = {
        id: randomUuid(),
        name: payload.name,
        source: payload.source,
        courseId: payload.source === 'filters' ? payload.courseId : null,
        filters: payload.source === 'filters' ? payload.filters : null,
        questionIds,
        createdAt: at,
        updatedAt: at,
      }
      updateDemoStudent((state) => ({ ...state, notebooks: [...state.notebooks, record] }))
      return jsonResponse(
        toNotebookView({ source: { kind: 'custom', record }, ...viewContext() }),
        201,
      )
    }),

    // §3.3: renomear o caderno do aluno.
    mockRoute('PATCH', '/notebooks/:id', ({ params, body }) => {
      const parsed = renameNotebookPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const record = findCustom(params.id)
      if (record instanceof Response) return record
      return saveCustom({ ...record, name: parsed.data.name, updatedAt: realNowIso() })
    }),

    // §3.3: apagar o caderno do aluno; as respostas ficam no histórico.
    mockRoute('DELETE', '/notebooks/:id', ({ params }) => {
      const record = findCustom(params.id)
      if (record instanceof Response) return record
      updateDemoStudent((state) => ({
        ...state,
        notebooks: state.notebooks.filter((item) => item.id !== record.id),
        notebookResets: state.notebookResets.filter((reset) => reset.notebookId !== record.id),
      }))
      return noContentResponse()
    }),

    // §4.5: reiniciar zera o progresso, dos dois tipos.
    mockRoute('POST', '/notebooks/:id/reset', ({ params }) => {
      const source = findNotebookSource(sources(), params.id)
      if (!source) return refuse('CADERNO_NAO_ENCONTRADO', 404)
      updateDemoStudent((state) => ({
        ...state,
        notebookResets: [...state.notebookResets, { notebookId: params.id, resetAt: realNowIso() }],
      }))
      return jsonResponse(toNotebookView({ source, ...viewContext() }))
    }),

    // §3.4: acrescentar a questão no fim do caderno do aluno.
    mockRoute('POST', '/notebooks/:id/questions', ({ params, body }) => {
      const parsed = addNotebookQuestionPayloadSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const record = findCustom(params.id)
      if (record instanceof Response) return record
      const { questionId } = parsed.data
      if (!questionExists(questionId)) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      if (record.questionIds.includes(questionId)) return refuse('QUESTAO_JA_NO_CADERNO', 409)
      if (record.questionIds.length >= NOTEBOOK_MAX_QUESTIONS) return refuse('CADERNO_CHEIO', 422)
      return saveCustom({
        ...record,
        questionIds: appendQuestions(record.questionIds, [questionId]),
        updatedAt: realNowIso(),
      })
    }),

    // §3.4 e §4.6: tirar a questão do caderno do aluno.
    mockRoute('DELETE', '/notebooks/:id/questions/:questionId', ({ params }) => {
      const record = findCustom(params.id)
      if (record instanceof Response) return record
      if (!record.questionIds.includes(params.questionId)) {
        return refuse('QUESTAO_FORA_DO_CADERNO', 404)
      }
      return saveCustom({
        ...record,
        questionIds: record.questionIds.filter((questionId) => questionId !== params.questionId),
        updatedAt: realNowIso(),
      })
    }),

    // §3.4: os cadernos do aluno que já têm a questão.
    mockRoute('GET', '/questions/:id/notebooks', ({ params }) => {
      if (!questionExists(params.id)) return refuse('QUESTAO_NAO_ENCONTRADA', 404)
      return jsonResponse({
        questionId: params.id,
        notebookIds: readDemoStudent()
          .notebooks.filter((record) => record.questionIds.includes(params.id))
          .map((record) => record.id),
      })
    }),
  ])
}
