import { beforeAll, describe, expect, it } from 'vitest'
import { z } from 'zod'

import {
  questionCommentSchema,
  questionStatisticsSchema,
  weeklyScoreSchema,
} from '#/shared/schemas/community.schema'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'
import { mainTopicId } from '#/shared/lib/question-topics.lib'

import { parseStudyCatalog, readRawSeed } from '../demo-catalog/demo-catalog.lib'
import {
  DEMO_CROWD_SIZE,
  buildCrowdQuestionLines,
  buildCrowdWeeklyScores,
  buildDemoCrowd,
  buildQuestionComments,
  buildQuestionStatistics,
  crowdStudentCourses,
  elapsedPeriodDays,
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

describe('elapsedPeriodDays (regras de Desempenho, §4.6 e §4.9)', () => {
  it('conta os dias inteiros de um período que já acabou, com os dois extremos', () => {
    expect(elapsedPeriodDays('2026-12-01', '2026-12-07', NOW)).toBe(7)
  })

  it('conta hoje pela parte que já passou em Brasília', () => {
    // 15h UTC = 12h em Brasília: meio dia.
    expect(elapsedPeriodDays('2026-12-17', '2026-12-17', NOW)).toBeCloseTo(0.5, 5)
    expect(elapsedPeriodDays('2026-12-11', '2026-12-17', NOW)).toBeCloseTo(6.5, 5)
  })

  it('não conta os dias depois de hoje, e o período futuro dá zero', () => {
    expect(elapsedPeriodDays('2026-12-17', '2026-12-31', NOW)).toBeCloseTo(0.5, 5)
    expect(elapsedPeriodDays('2026-12-20', '2026-12-31', NOW)).toBe(0)
  })
})

describe('buildCrowdQuestionLines (regras de Desempenho, §4.9 e §4.19)', () => {
  const lines = (from: string, to: string, courseIndex = 0) =>
    buildCrowdQuestionLines({
      catalog,
      courseId: catalog.courses[courseIndex].id,
      from,
      to,
      now: NOW,
    })

  it('traz só os alunos fictícios do curso', () => {
    const courseIds = catalog.courses.map((course) => course.id)
    for (const [index, course] of catalog.courses.entries()) {
      const expected = buildDemoCrowd().filter((student) =>
        crowdStudentCourses(student, courseIds).includes(course.id),
      )
      expect(lines('2026-11-18', '2026-12-17', index).map((line) => line.studentId)).toEqual(
        expected.map((student) => student.id),
      )
    }
  })

  it('tem acertos entre zero e as respostas, e só questões dos cursos do aluno', () => {
    const courseIds = catalog.courses.map((course) => course.id)
    const crowd = buildDemoCrowd()
    const questions = new Map(catalog.questions.map((question) => [question.id, question]))
    for (const student of lines('2026-11-18', '2026-12-17')) {
      const fictional = crowd.find((item) => item.id === student.studentId)
      if (!fictional) throw new Error('aluno fictício desconhecido')
      const mine = crowdStudentCourses(fictional, courseIds)
      for (const [questionId, line] of student.questions) {
        expect(questions.get(questionId)?.courseIds.some((id) => mine.includes(id))).toBe(true)
        expect(line.answered).toBeGreaterThan(0)
        expect(line.correct).toBeGreaterThanOrEqual(0)
        expect(line.correct).toBeLessThanOrEqual(line.answered)
      }
    }
  })

  it('reparte o assunto entre as questões dele, sem diferença de mais de uma resposta', () => {
    const month = lines('2026-11-18', '2026-12-17')
    const questions = new Map(catalog.questions.map((question) => [question.id, question]))
    for (const student of month) {
      const byTopic = new Map<string, { answered: number; correct: number }[]>()
      for (const [questionId, line] of student.questions) {
        const question = questions.get(questionId)
        if (!question) throw new Error('questão desconhecida')
        const topicId = mainTopicId(question)
        byTopic.set(topicId, [...(byTopic.get(topicId) ?? []), line])
      }
      for (const topicLines of byTopic.values()) {
        const counts = topicLines.map((line) => line.answered)
        expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
        // Os acertos de cada questão ficam a menos de um da taxa do assunto.
        const answered = counts.reduce((sum, count) => sum + count, 0)
        const correct = topicLines.reduce((sum, line) => sum + line.correct, 0)
        for (const line of topicLines) {
          expect(Math.abs(line.correct - (line.answered * correct) / answered)).toBeLessThanOrEqual(
            1,
          )
        }
      }
    }
    expect(month.some((student) => student.questions.size > 0)).toBe(true)
  })

  it('é estável e cresce com o período', () => {
    const month = lines('2026-11-18', '2026-12-17')
    const week = lines('2026-12-11', '2026-12-17')
    expect(lines('2026-11-18', '2026-12-17')).toEqual(month)
    month.forEach((student, index) => {
      for (const [questionId, line] of week[index].questions) {
        expect(student.questions.get(questionId)?.answered ?? 0).toBeGreaterThanOrEqual(
          line.answered,
        )
      }
    })
    const total = (all: typeof month) =>
      all.reduce(
        (sum, student) =>
          sum + [...student.questions.values()].reduce((part, line) => part + line.answered, 0),
        0,
      )
    expect(total(month)).toBeGreaterThan(total(week))
  })

  it('não tem resposta num período que ainda não começou', () => {
    expect(lines('2026-12-20', '2026-12-31').every((student) => student.questions.size === 0)).toBe(
      true,
    )
  })
})
