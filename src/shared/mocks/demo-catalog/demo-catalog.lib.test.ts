import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  buildDemoMockExams,
  getDemoCatalog,
  isInCourse,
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
