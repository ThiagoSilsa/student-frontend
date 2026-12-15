import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  buildDemoMockExams,
  countCourseContent,
  getDemoCatalog,
  isInCourse,
  isInScope,
  isInStudentCourses,
  loadDemoCatalog,
  parseStudyCatalog,
  readRawSeed,
  setDemoCatalog,
} from './demo-catalog.lib'

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

afterEach(() => {
  setDemoCatalog(null)
})

describe('loadDemoCatalog / getDemoCatalog', () => {
  it('recusa a leitura síncrona antes de a amostra carregar', () => {
    expect(() => getDemoCatalog()).toThrow(/ainda não carregou/)
  })

  it('carrega uma vez e devolve o mesmo catálogo depois', async () => {
    const first = await loadDemoCatalog()

    expect(getDemoCatalog()).toBe(first)
    await expect(loadDemoCatalog()).resolves.toBe(first)
  })
})

describe('parseStudyCatalog', () => {
  it('recusa um arquivo fora do contrato', async () => {
    const raw = await readRawSeed()

    expect(() => parseStudyCatalog({ ...raw, courses: [{ id: 'não é uuid' }] })).toThrow()
  })
})

describe('isInCourse', () => {
  it('olha só a lista de cursos do item (regras, §3.2)', () => {
    expect(isInCourse({ courseIds: ['a', 'b'] }, 'b')).toBe(true)
    expect(isInCourse({ courseIds: [] }, 'b')).toBe(false)
  })
})

describe('isInScope (regras, §3.4)', () => {
  it('com curso, é o curso; sem curso, todo item que está em algum curso', () => {
    expect(isInScope({ courseIds: ['a', 'b'] }, 'b')).toBe(true)
    expect(isInScope({ courseIds: ['a'] }, 'b')).toBe(false)
    expect(isInScope({ courseIds: ['a'] }, null)).toBe(true)
    // O item sem curso continua escondido, com ou sem curso (§3.2).
    expect(isInScope({ courseIds: [] }, null)).toBe(false)
  })
})

describe('isInStudentCourses (regras, §3.4)', () => {
  it('com cursos, basta um deles; sem curso, qualquer item que está em algum curso', () => {
    expect(isInStudentCourses({ courseIds: ['a', 'b'] }, ['c', 'b'])).toBe(true)
    expect(isInStudentCourses({ courseIds: ['a'] }, ['c'])).toBe(false)
    expect(isInStudentCourses({ courseIds: ['a'] }, [])).toBe(true)
    expect(isInStudentCourses({ courseIds: [] }, [])).toBe(false)
  })
})

describe('buildDemoMockExams', () => {
  it('monta dois simulados por curso, sem repetir questão entre eles', () => {
    const exams = buildDemoMockExams(catalog)

    for (const course of catalog.courses) {
      const ofCourse = exams.filter((exam) => exam.courseId === course.id)
      const [first, second] = ofCourse

      expect(ofCourse).toHaveLength(2)
      expect(first.questionIds.filter((id) => second.questionIds.includes(id))).toEqual([])
    }
  })

  it('só usa questões do curso e é estável entre chamadas', () => {
    const exams = buildDemoMockExams(catalog)
    const byId = new Map(catalog.questions.map((question) => [question.id, question]))

    for (const exam of exams) {
      expect(exam.questionIds.every((id) => byId.get(id)?.courseIds.includes(exam.courseId))).toBe(
        true,
      )
    }
    expect(buildDemoMockExams(catalog)).toEqual(exams)
  })
})

describe('countCourseContent', () => {
  it('conta só o que está no recorte do curso (regras, §5.5)', () => {
    const mockExams = buildDemoMockExams(catalog)
    const [angra] = catalog.courses
    const counts = countCourseContent(catalog, mockExams, angra.id)

    expect(counts.questions).toBe(catalog.questions.filter((q) => isInCourse(q, angra.id)).length)
    expect(counts.questions).toBeGreaterThan(0)
    expect(counts.mockExams).toBe(2)
    expect(counts.quizzes).toBeGreaterThan(0)
  })

  it('dá zero quiz ao curso livre da amostra, que esconde o Quiz do menu (regras, §5.8)', () => {
    const free = catalog.courses.find((course) => course.kind === 'free')
    if (!free) throw new Error('curso livre ausente da amostra')

    expect(countCourseContent(catalog, [], free.id).quizzes).toBe(0)
  })
})
