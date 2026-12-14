import { beforeAll, describe, expect, it } from 'vitest'
import { z } from 'zod'

import {
  questionCommentSchema,
  questionStatisticsSchema,
  weeklyScoreSchema,
} from '#/shared/schemas/community.schema'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { parseStudyCatalog, readRawSeed } from '../demo-catalog/demo-catalog.lib'
import {
  DEMO_CROWD_SIZE,
  buildCrowdWeeklyScores,
  buildDemoCrowd,
  buildQuestionComments,
  buildQuestionStatistics,
  crowdStudentCourses,
} from './demo-crowd.lib'

/** Quinta-feira, 17/12/2026, 15h UTC (semana de 14/12). */
const NOW = new Date('2026-12-17T15:00:00Z')

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

describe('buildDemoCrowd', () => {
  it('tem trinta alunos de nomes diferentes', () => {
    const crowd = buildDemoCrowd()

    expect(crowd).toHaveLength(DEMO_CROWD_SIZE)
    expect(new Set(crowd.map((student) => student.name)).size).toBe(DEMO_CROWD_SIZE)
    expect(new Set(crowd.map((student) => student.id)).size).toBe(DEMO_CROWD_SIZE)
  })
})

describe('buildQuestionStatistics', () => {
  it('soma o total nas alternativas e segue o contrato', () => {
    for (const question of catalog.questions.slice(0, 50)) {
      const stats = buildQuestionStatistics(question)

      expect(questionStatisticsSchema.safeParse(stats).success).toBe(true)
      expect(stats.choiceCounts).toHaveLength(question.alternatives.length)
      expect(stats.choiceCounts.reduce((sum, count) => sum + count, 0)).toBe(stats.totalAnswers)
    }
  })

  it('acerta mais as fáceis que as difíceis, na média', () => {
    const rateOf = (difficulty: string) => {
      const stats = catalog.questions
        .filter((question) => question.difficulty === difficulty)
        .map((question) => {
          const result = buildQuestionStatistics(question)
          return result.choiceCounts[question.correctIndex] / result.totalAnswers
        })
      return stats.reduce((sum, rate) => sum + rate, 0) / stats.length
    }

    expect(rateOf('easy')).toBeGreaterThan(rateOf('hard') + 0.2)
  })
})

describe('buildQuestionComments', () => {
  it('comenta parte das questões, no passado, e segue o contrato', () => {
    const comments = buildQuestionComments(catalog, NOW)
    const commented = new Set(comments.map((comment) => comment.questionId))

    expect(z.array(questionCommentSchema).safeParse(comments).success).toBe(true)
    expect(commented.size).toBeGreaterThan(catalog.questions.length / 5)
    expect(commented.size).toBeLessThan(catalog.questions.length / 2)
    expect(comments.every((comment) => new Date(comment.createdAt) < NOW)).toBe(true)
  })

  it('é determinístico', () => {
    expect(buildQuestionComments(catalog, NOW)).toEqual(buildQuestionComments(catalog, NOW))
  })
})

describe('crowdStudentCourses', () => {
  it('põe todos no primeiro curso e só parte nos outros', () => {
    const courseIds = catalog.courses.map((course) => course.id)
    const crowd = buildDemoCrowd()
    const inSecond = crowd.filter((student) =>
      crowdStudentCourses(student, courseIds).includes(courseIds[1]),
    )

    expect(
      crowd.every((student) => crowdStudentCourses(student, courseIds).includes(courseIds[0])),
    ).toBe(true)
    expect(inSecond.length).toBeGreaterThan(0)
    expect(inSecond.length).toBeLessThan(crowd.length)
  })
})

describe('buildCrowdWeeklyScores', () => {
  const courseId = () => catalog.courses[0].id

  it('dá o placar da semana passada inteira e o da atual pela metade do caminho', () => {
    const lastWeek = buildCrowdWeeklyScores({
      catalog,
      courseId: courseId(),
      weekKey: '2026-12-07',
      now: NOW,
    })
    const thisWeek = buildCrowdWeeklyScores({
      catalog,
      courseId: courseId(),
      weekKey: '2026-12-14',
      now: NOW,
    })
    const total = (scores: { correct: number }[]) =>
      scores.reduce((sum, score) => sum + score.correct, 0)

    expect(z.array(weeklyScoreSchema).safeParse(lastWeek).success).toBe(true)
    expect(lastWeek).toHaveLength(DEMO_CROWD_SIZE)
    expect(total(thisWeek)).toBeLessThan(total(lastWeek))
    expect(thisWeek.every((score) => score.answered >= score.correct)).toBe(true)
  })

  it('não tem placar de semana futura', () => {
    expect(
      buildCrowdWeeklyScores({ catalog, courseId: courseId(), weekKey: '2026-12-21', now: NOW }),
    ).toEqual([])
  })
})
