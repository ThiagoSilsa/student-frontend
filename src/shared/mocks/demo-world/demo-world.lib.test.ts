import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { parseStudyCatalog, readRawSeed, setDemoCatalog } from '../demo-catalog/demo-catalog.lib'
import { restoreDemoStudentState } from '../demo-student/demo-student.store'
import { stubMemoryStorage } from '../storage.test-support'
import {
  buildDemoWorld,
  getDemoWorld,
  initialDemoStudentState,
  loadDemoWorld,
  mergeDemoActivity,
  readDemoActivity,
  readDemoStudent,
  setDemoWorld,
  updateDemoStudent,
} from './demo-world.lib'

const NOW = new Date('2026-12-17T15:00:00Z')

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
})

afterEach(() => {
  setDemoWorld(null)
  setDemoCatalog(null)
  restoreDemoStudentState()
})

describe('initialDemoStudentState', () => {
  it('matricula nos dois concursos, com o primeiro ativo (regras, §7.1)', () => {
    const contests = catalog.courses.filter((course) => course.kind === 'contest').map((c) => c.id)
    const state = initialDemoStudentState(catalog)

    expect(state.courseIds).toEqual(contests)
    expect(state.activeCourseId).toBe(contests[0])
    expect(state.activity.questionAnswers).toEqual([])
    expect(state.community.questionReports).toEqual([])
  })
})

describe('buildDemoWorld', () => {
  it('monta simulados, histórico e comentários do mesmo instante', () => {
    const world = buildDemoWorld(catalog, NOW)

    expect(world.mockExams.length).toBeGreaterThan(0)
    expect(world.history.questionAnswers.length).toBeGreaterThan(100)
    expect(world.comments.length).toBeGreaterThan(0)
    expect(world.builtAt).toBe(NOW)
  })

  it('traz as denúncias antigas e sobe a versão da questão editada (regras de Questões, §9.3)', () => {
    const world = buildDemoWorld(catalog, NOW)
    const resolved = world.questionReports.find((report) => report.status === 'resolved')
    const edited = world.catalog.questions.find((question) => question.id === resolved?.questionId)

    expect(world.questionReports.map((report) => report.status)).toEqual(['resolved', 'open'])
    expect(edited?.version).toBe((resolved?.questionVersion ?? 0) + 1)
  })
})

describe('loadDemoWorld / getDemoWorld', () => {
  it('recusa a leitura antes de carregar e monta uma vez só', async () => {
    expect(() => getDemoWorld()).toThrow(/ainda não carregou/)

    const world = await loadDemoWorld()

    expect(getDemoWorld()).toBe(world)
    await expect(loadDemoWorld()).resolves.toBe(world)
  })
})

describe('readDemoStudent / updateDemoStudent', () => {
  it('lê o estado inicial e grava a mudança', () => {
    setDemoWorld(buildDemoWorld(catalog, NOW))
    const [, second] = readDemoStudent().courseIds

    updateDemoStudent((state) => ({ ...state, activeCourseId: second }))

    expect(readDemoStudent().activeCourseId).toBe(second)
  })
})

describe('mergeDemoActivity / readDemoActivity', () => {
  it('soma o histórico fabricado e o que a sessão gravou', () => {
    const world = buildDemoWorld(catalog, new Date('2026-12-17T15:00:00Z'))
    setDemoWorld(world)
    const extra = {
      ...world.history.questionAnswers[0],
      id: '0b6f6c1e-8d2a-4f3b-9c1d-2e3f4a5b6c7d',
    }
    updateDemoStudent((state) => ({
      ...state,
      activity: { ...state.activity, questionAnswers: [extra] },
    }))

    const merged = readDemoActivity()

    expect(merged.questionAnswers).toHaveLength(world.history.questionAnswers.length + 1)
    expect(merged.questionAnswers.at(-1)).toEqual(extra)
    expect(mergeDemoActivity(world.history, world.history).mockExamAttempts).toHaveLength(
      world.history.mockExamAttempts.length * 2,
    )
  })
})
