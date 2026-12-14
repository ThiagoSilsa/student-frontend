import {
  MockContractError,
  getActiveDemoAccount,
  guardMockContract,
  jsonResponse,
  mockRoute,
  paginateRows,
  readMockBody,
  registerMockRoutes,
} from '#/shared/mocks'
import {
  countCourseContent,
  getDemoWorld,
  readDemoStudent,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'
import type { DemoStudentState } from '#/shared/mocks/demo-world'
import {
  updateActiveCourseSchema,
  updateMyCoursesSchema,
} from '#/shared/schemas/student-profile.schema'
import type { Course } from '#/shared/types/study-catalog.types'

import { searchCourses } from './course-search.lib'
import type { CourseList, Me, StudentCourse } from '#/shared/types/student-profile.types'

/*
  Rotas transversais da área do aluno (regras de cursos e recorte, §5): quem
  está logado, o catálogo de cursos, os cursos do aluno e o curso ativo. São o
  contrato do `student-backend` para esses endpoints (ADR 0001, decisão 4).

  Moram no app, e não numa feature, porque a barra lateral (widget), a escolha
  de cursos e todas as telas recortadas pelo curso as consomem.
*/

/** Recusa no formato da API: o código vira a chave de tradução (`apiErrorKeyMap`). */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

/**
 * O aluno logado, a partir da conta demo e do estado da sessão.
 *
 * @throws MockContractError 401 fora de uma sessão demo, como a API sem sessão.
 */
function buildMe(state: DemoStudentState): Me {
  const account = getActiveDemoAccount()
  if (!account) throw new MockContractError('NAO_AUTENTICADO', 401)
  return {
    id: account.id,
    // O nome que o aluno escolheu em Minha conta vale mais que o da conta (ADR 0006, decisão 2).
    name: state.profile.name ?? account.name,
    email: account.email,
    courseIds: state.courseIds,
    activeCourseId: state.activeCourseId,
  }
}

/** O curso com o tamanho do conteúdo dele (ADR 0002, adendo de 2026-12-14). */
function withCounts(course: Course): StudentCourse {
  const { catalog, mockExams } = getDemoWorld()
  return { ...course, contentCounts: countCourseContent(catalog, mockExams, course.id) }
}

function listOf(courses: Course[]): CourseList {
  return { data: courses.map(withCounts), count: courses.length }
}

/** Registra as rotas transversais no router de mocks. */
export function registerShellMockRoutes(): void {
  registerMockRoutes([
    mockRoute('GET', '/me', () =>
      guardMockContract(() => jsonResponse(buildMe(readDemoStudent()))),
    ),

    // §5.9: a busca do catálogo, paginada por `limit` e `offset` (10 por padrão).
    mockRoute('GET', '/courses', ({ query }) => {
      const found = searchCourses(getDemoWorld().catalog.courses, query.get('search') ?? '')
      const page = paginateRows(found, query)
      return jsonResponse({ ...page, data: page.data.map(withCounts) })
    }),

    mockRoute('GET', '/me/courses', () => {
      const { courses } = getDemoWorld().catalog
      const byId = new Map(courses.map((course) => [course.id, course]))
      const mine = readDemoStudent()
        .courseIds.map((id) => byId.get(id))
        .filter((course): course is Course => course !== undefined)
      return jsonResponse(listOf(mine))
    }),

    // §5.1 e §5.3: escolher os cursos; ao menos um, todos do catálogo. Se o
    // ativo saiu da lista (ou não havia ativo), o primeiro da lista vira o ativo.
    mockRoute('PUT', '/me/courses', ({ body }) => {
      const raw = readMockBody(body)
      if (Array.isArray(raw.courseIds) && raw.courseIds.length === 0) {
        return refuse('ALUNO_PRECISA_DE_UM_CURSO', 422)
      }
      const parsed = updateMyCoursesSchema.safeParse(raw)
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)

      const known = new Set(getDemoWorld().catalog.courses.map((course) => course.id))
      const courseIds = [...new Set(parsed.data.courseIds)]
      if (!courseIds.every((id) => known.has(id))) return refuse('CURSO_NAO_ENCONTRADO', 404)

      const next = updateDemoStudent((state) => ({
        ...state,
        courseIds,
        activeCourseId:
          state.activeCourseId && courseIds.includes(state.activeCourseId)
            ? state.activeCourseId
            : courseIds[0],
      }))
      return guardMockContract(() => jsonResponse(buildMe(next)))
    }),

    // §5.2: trocar o curso ativo, só para um dos cursos do aluno.
    mockRoute('PUT', '/me/active-course', ({ body }) => {
      const parsed = updateActiveCourseSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)

      const { courseId } = parsed.data
      if (!getDemoWorld().catalog.courses.some((course) => course.id === courseId)) {
        return refuse('CURSO_NAO_ENCONTRADO', 404)
      }
      if (!readDemoStudent().courseIds.includes(courseId)) {
        return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
      }

      const next = updateDemoStudent((state) => ({ ...state, activeCourseId: courseId }))
      return guardMockContract(() => jsonResponse(buildMe(next)))
    }),
  ])
}
