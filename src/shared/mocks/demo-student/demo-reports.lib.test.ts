import { beforeAll, describe, expect, it } from 'vitest'

import { questionReportSchema } from '#/shared/schemas/community.schema'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { parseStudyCatalog, readRawSeed } from '../demo-catalog/demo-catalog.lib'
import { buildDemoQuestionReports, withEditedQuestions } from './demo-reports.lib'

const NOW = new Date('2026-12-17T15:00:00Z')
const DAY_MS = 24 * 60 * 60 * 1000

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

/** Uma resposta do aluno, `daysAgo` dias antes de `NOW`. */
function answer(questionIndex: number, daysAgo: number, correct: boolean): QuestionAnswer {
  return {
    id: `00000000-0000-4000-8000-${String(questionIndex).padStart(6, '0')}${String(daysAgo).padStart(6, '0')}`,
    questionId: catalog.questions[questionIndex].id,
    choiceIndex: 0,
    correct,
    answeredAt: new Date(NOW.getTime() - daysAgo * DAY_MS).toISOString(),
    origin: 'questions',
    notebookId: null,
  }
}

describe('buildDemoQuestionReports', () => {
  it('faz uma denúncia resolvida e antiga e outra aberta e recente (regras de Questões, §9)', () => {
    const answers = [
      answer(0, 20, false),
      answer(1, 10, false),
      answer(2, 3, false),
      answer(3, 1, true),
    ]

    const { reports, editedQuestionIds } = buildDemoQuestionReports({ catalog, answers, now: NOW })

    expect(reports.map((report) => report.status)).toEqual(['resolved', 'open'])
    expect(reports[0].questionId).toBe(catalog.questions[1].id)
    expect(reports[0].teamReply).not.toBeNull()
    expect(reports[1].questionId).toBe(catalog.questions[2].id)
    expect(reports[1].resolvedAt).toBeNull()
    expect(editedQuestionIds).toEqual([catalog.questions[1].id])
    reports.forEach((report) => expect(questionReportSchema.parse(report)).toEqual(report))
  })

  it('não repete a questão quando o único erro é antigo', () => {
    const { reports } = buildDemoQuestionReports({
      catalog,
      answers: [answer(0, 20, false)],
      now: NOW,
    })

    expect(reports.map((report) => report.status)).toEqual(['resolved'])
  })

  it('sem erro, não há denúncia nem questão editada', () => {
    expect(buildDemoQuestionReports({ catalog, answers: [answer(0, 2, true)], now: NOW })).toEqual({
      reports: [],
      editedQuestionIds: [],
    })
  })

  it('só com erro recente, fica só a denúncia aberta', () => {
    const { reports, editedQuestionIds } = buildDemoQuestionReports({
      catalog,
      answers: [answer(0, 2, false)],
      now: NOW,
    })

    expect(reports.map((report) => report.status)).toEqual(['open'])
    expect(editedQuestionIds).toEqual([])
  })
})

describe('withEditedQuestions', () => {
  it('sobe uma versão só das questões editadas, sem mudar o catálogo recebido', () => {
    const [first, second] = catalog.questions

    const edited = withEditedQuestions(catalog, [first.id])

    expect(edited.questions[0].version).toBe(first.version + 1)
    expect(edited.questions[1]).toBe(second)
    expect(catalog.questions[0].version).toBe(first.version)
  })

  it('sem questão editada, devolve o mesmo catálogo', () => {
    expect(withEditedQuestions(catalog, [])).toBe(catalog)
  })
})
