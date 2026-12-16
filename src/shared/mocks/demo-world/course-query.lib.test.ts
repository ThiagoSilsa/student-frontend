import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { parseStudyCatalog, readRawSeed } from '../demo-catalog/demo-catalog.lib'
import { restoreDemoStudentState } from '../demo-student/demo-student.store'
import { stubMemoryStorage } from '../storage.test-support'
import {
  COURSE_REQUIRED_CODE,
  readOptionalCourseId,
  readRequiredCourseId,
  refuseStudentWithoutCourse,
} from './course-query.lib'
import { buildDemoWorld, setDemoWorld, updateDemoStudent } from './demo-world.lib'

let catalog: StudyCatalog
let angra: string
let freeCourse: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  angra = catalog.courses.filter((course) => course.kind === 'contest')[0].id
  freeCourse = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date()))
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
})

/** O código e o status da recusa. */
async function refusal(result: unknown): Promise<{ status: number; code: string }> {
  if (!(result instanceof Response)) throw new Error('esperava a recusa')
  const body = (await result.json()) as { code: string }
  return { status: result.status, code: body.code }
}

describe('readOptionalCourseId (ADR 0002, adendo do aluno sem curso)', () => {
  it('sem courseId, o catálogo inteiro (regras de cursos e recorte, §3.4)', () => {
    expect(readOptionalCourseId(new URLSearchParams())).toEqual({ courseId: null })
  })

  it('com um curso do aluno, o curso', () => {
    expect(readOptionalCourseId(new URLSearchParams({ courseId: angra }))).toEqual({
      courseId: angra,
    })
  })

  it('confere o curso presente como antes: 400, 404 e 422', async () => {
    expect(await refusal(readOptionalCourseId(new URLSearchParams({ courseId: '' })))).toEqual({
      status: 400,
      code: 'VALIDATION_ERROR',
    })
    const unknown = '0f0e0d0c-0b0a-4909-8807-060504030201'
    expect(await refusal(readOptionalCourseId(new URLSearchParams({ courseId: unknown })))).toEqual(
      { status: 404, code: 'CURSO_NAO_ENCONTRADO' },
    )
    expect(
      await refusal(readOptionalCourseId(new URLSearchParams({ courseId: freeCourse }))),
    ).toEqual({ status: 422, code: 'CURSO_FORA_DOS_CURSOS_DO_ALUNO' })
  })
})

describe('readRequiredCourseId (simulados e ranking, §3.4)', () => {
  it('sem courseId, ou vazio, recusa com CURSO_OBRIGATORIO', async () => {
    expect(await refusal(readRequiredCourseId(new URLSearchParams()))).toEqual({
      status: 400,
      code: COURSE_REQUIRED_CODE,
    })
    expect(await refusal(readRequiredCourseId(new URLSearchParams({ courseId: '' })))).toEqual({
      status: 400,
      code: COURSE_REQUIRED_CODE,
    })
  })

  it('com um curso do aluno, o curso; fora dos cursos dele, 422', async () => {
    expect(readRequiredCourseId(new URLSearchParams({ courseId: angra }))).toEqual({
      courseId: angra,
    })
    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    expect(await refusal(readRequiredCourseId(new URLSearchParams({ courseId: angra })))).toEqual({
      status: 422,
      code: 'CURSO_FORA_DOS_CURSOS_DO_ALUNO',
    })
  })
})

describe('refuseStudentWithoutCourse (regras de cursos e recorte, §5.17; D65)', () => {
  it('com curso, deixa passar; sem curso, recusa com CURSO_OBRIGATORIO', async () => {
    expect(refuseStudentWithoutCourse()).toBeNull()

    updateDemoStudent((state) => ({ ...state, courseIds: [], activeCourseId: null }))
    expect(await refusal(refuseStudentWithoutCourse())).toEqual({
      status: 400,
      code: COURSE_REQUIRED_CODE,
    })
  })
})
