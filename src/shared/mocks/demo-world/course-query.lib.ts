// Mocks
import { jsonResponse } from '../mock-response.lib'
import { getDemoWorld, readDemoStudent } from './demo-world.lib'

/*
  O curso das consultas do aluno (ADR 0002, adendo do aluno sem curso; regras
  de cursos e recorte, §3.4 e §5.10). As rotas do que funciona sem curso usam
  `readOptionalCourseId`: sem `courseId`, o recorte é o catálogo inteiro. As do
  que é de um curso (simulados e ranking; desde a D65, também aprendizado,
  flashcards e quiz, §5.17) usam `readRequiredCourseId`, que recusa com
  `CURSO_OBRIGATORIO`; as rotas dessas partes que não levam o curso recusam o
  aluno sem curso com `refuseStudentWithoutCourse`.
*/

/** O código da recusa de uma rota que só existe com um curso. */
export const COURSE_REQUIRED_CODE = 'CURSO_OBRIGATORIO'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** O curso lido, ou a recusa no formato da API. */
export type CourseQueryResult<T extends string | null> = { courseId: T } | Response

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

/**
 * Confere um curso pedido: um UUID (400), do catálogo (404) e um dos cursos
 * do aluno (422; regras de cursos e recorte, §5.2).
 */
function checkStudentCourse(courseId: string): Response | null {
  if (!UUID.test(courseId)) return refuse('VALIDATION_ERROR', 400)
  if (!getDemoWorld().catalog.courses.some((course) => course.id === courseId)) {
    return refuse('CURSO_NAO_ENCONTRADO', 404)
  }
  if (!readDemoStudent().courseIds.includes(courseId)) {
    return refuse('CURSO_FORA_DOS_CURSOS_DO_ALUNO', 422)
  }
  return null
}

/**
 * O curso da consulta, que pode faltar: sem `courseId`, `null`, e a rota
 * responde sobre o catálogo inteiro (§3.4). Presente, ele é conferido como
 * antes (400, 404, 422).
 *
 * @param query - A consulta da rota.
 * @returns O curso, `null` sem curso, ou a recusa.
 */
export function readOptionalCourseId(query: URLSearchParams): CourseQueryResult<string | null> {
  const courseId = query.get('courseId')
  if (courseId === null) return { courseId: null }
  return checkStudentCourse(courseId) ?? { courseId }
}

/**
 * O curso da consulta de uma rota que só existe com um curso (simulados,
 * ranking, aprendizado, flashcards e quiz; §3.4 e §5.17): sem `courseId`, ou
 * vazio, 400 `CURSO_OBRIGATORIO`.
 *
 * @param query - A consulta da rota.
 * @returns O curso, ou a recusa.
 */
export function readRequiredCourseId(query: URLSearchParams): CourseQueryResult<string> {
  const courseId = query.get('courseId')
  if (!courseId) return refuse(COURSE_REQUIRED_CODE, 400)
  return checkStudentCourse(courseId) ?? { courseId }
}

/**
 * A recusa de uma rota de uma parte que pede um curso e que não leva o curso
 * na consulta (o resumo da janela do gabarito, marcar um resumo, revisar um
 * card, responder um quiz; regras de cursos e recorte, §5.17): o aluno sem
 * curso recebe 400 `CURSO_OBRIGATORIO`.
 *
 * @returns A recusa, ou `null` quando o aluno tem ao menos um curso.
 */
export function refuseStudentWithoutCourse(): Response | null {
  return readDemoStudent().courseIds.length === 0 ? refuse(COURSE_REQUIRED_CODE, 400) : null
}
