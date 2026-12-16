import { describe, expect, it } from 'vitest'

import {
  buildWeeklyErrorNotebook,
  closedWeeklyErrorNotebooks,
  currentWeekErrors,
  orderedWrongQuestionIds,
  weekEndOf,
} from './weekly-error-notebook.lib'

import type { QuestionAnswer } from '../types/student-activity.types'

const Q1 = '11111111-1111-4111-8111-111111111111'
const Q2 = '22222222-2222-4222-8222-222222222222'
const Q3 = '33333333-3333-4333-8333-333333333333'

let sequence = 0

/** Uma resposta num instante UTC. */
function answer(questionId: string, answeredAt: string, correct: boolean): QuestionAnswer {
  sequence += 1
  return {
    id: `aaaaaaaa-aaaa-4aaa-8aaa-${String(sequence).padStart(12, '0')}`,
    questionId,
    choiceIndex: correct ? 0 : 1,
    correct,
    answeredAt,
    origin: 'questions',
    notebookId: null,
  }
}

describe('weekEndOf', () => {
  it('dá o domingo da semana, também na virada do mês (§5.4)', () => {
    expect(weekEndOf('2026-12-07')).toBe('2026-12-13')
    expect(weekEndOf('2026-12-28')).toBe('2027-01-03')
  })
})

describe('orderedWrongQuestionIds', () => {
  it('ordena da errada por último à errada primeiro, sem repetir (regras de Cadernos, §5.2)', () => {
    const answers = [
      answer(Q1, '2026-12-08T10:00:00.000Z', false),
      answer(Q2, '2026-12-09T10:00:00.000Z', false),
      answer(Q1, '2026-12-10T10:00:00.000Z', false),
      answer(Q3, '2026-12-10T11:00:00.000Z', true),
    ]

    expect(orderedWrongQuestionIds(answers)).toEqual([Q1, Q2])
  })

  it('no mesmo instante (simulado entregue), mantém a ordem da lista', () => {
    const at = '2026-12-12T17:00:00.000Z'
    const answers = [answer(Q2, at, false), answer(Q1, at, false), answer(Q3, at, false)]

    expect(orderedWrongQuestionIds(answers)).toEqual([Q2, Q1, Q3])
  })

  it('sem resposta, não há questão', () => {
    expect(orderedWrongQuestionIds([])).toEqual([])
  })
})

describe('buildWeeklyErrorNotebook', () => {
  it('semana sem erro não gera caderno (§5.3)', () => {
    const answers = [
      answer(Q1, '2026-12-08T10:00:00.000Z', true),
      answer(Q2, '2026-12-09T10:00:00.000Z', true),
    ]

    expect(buildWeeklyErrorNotebook(answers, '2026-12-07')).toBeNull()
    expect(buildWeeklyErrorNotebook([], '2026-12-07')).toBeNull()
  })

  it('a questão errada e depois acertada na mesma semana entra (§5.2, premissa)', () => {
    const answers = [
      answer(Q1, '2026-12-08T10:00:00.000Z', false),
      answer(Q1, '2026-12-11T10:00:00.000Z', true),
    ]

    expect(buildWeeklyErrorNotebook(answers, '2026-12-07')?.questionIds).toEqual([Q1])
  })

  it('a semana vira à 0h de segunda em Brasília, e não em UTC (§5.1)', () => {
    const answers = [
      // Domingo, 23h59 em Brasília (segunda, 02h59 em UTC): ainda é a semana de 07/12.
      answer(Q1, '2026-12-14T02:59:00.000Z', false),
      // Segunda, 0h em Brasília (03h em UTC): já é a semana de 14/12.
      answer(Q2, '2026-12-14T03:00:00.000Z', false),
      // Segunda, 0h em UTC, mas ainda domingo à noite em Brasília.
      answer(Q3, '2026-12-14T00:00:00.000Z', false),
    ]

    const notebook = buildWeeklyErrorNotebook(answers, '2026-12-07')

    expect(notebook).toEqual({
      weekStart: '2026-12-07',
      weekEnd: '2026-12-13',
      closedAt: '2026-12-14T03:00:00.000Z',
      questionIds: [Q1, Q3],
    })
    expect(buildWeeklyErrorNotebook(answers, '2026-12-14')?.questionIds).toEqual([Q2])
  })

  it('a resposta à 0h de segunda em Brasília abre a semana (§5.1)', () => {
    const answers = [answer(Q1, '2026-12-07T03:00:00.000Z', false)]

    expect(buildWeeklyErrorNotebook(answers, '2026-12-07')?.questionIds).toEqual([Q1])
    expect(buildWeeklyErrorNotebook(answers, '2026-11-30')).toBeNull()
  })
})

describe('closedWeeklyErrorNotebooks', () => {
  it('traz as semanas fechadas com erro, da mais recente à mais antiga, sem a em andamento (§5.5 e §5.6)', () => {
    const answers = [
      answer(Q1, '2026-11-24T12:00:00.000Z', false),
      answer(Q2, '2026-12-02T12:00:00.000Z', true),
      answer(Q3, '2026-12-09T12:00:00.000Z', false),
      answer(Q2, '2026-12-15T12:00:00.000Z', false),
    ]

    const notebooks = closedWeeklyErrorNotebooks(answers, new Date('2026-12-16T12:00:00.000Z'))

    expect(notebooks.map((notebook) => notebook.weekStart)).toEqual(['2026-12-07', '2026-11-23'])
    expect(notebooks[0].questionIds).toEqual([Q3])
  })

  it('rodar mais tarde dá o mesmo caderno da semana fechada (§5.5)', () => {
    const answers = [answer(Q1, '2026-12-09T12:00:00.000Z', false)]
    const onTime = closedWeeklyErrorNotebooks(answers, new Date('2026-12-14T03:00:00.000Z'))
    const late = closedWeeklyErrorNotebooks(
      [...answers, answer(Q2, '2026-12-20T12:00:00.000Z', false)],
      new Date('2026-12-21T12:00:00.000Z'),
    )

    expect(late.find((notebook) => notebook.weekStart === '2026-12-07')).toEqual(onTime[0])
  })

  it('no domingo à noite, a semana ainda não fechou', () => {
    const answers = [answer(Q1, '2026-12-09T12:00:00.000Z', false)]

    expect(closedWeeklyErrorNotebooks(answers, new Date('2026-12-14T02:59:59.000Z'))).toEqual([])
    expect(closedWeeklyErrorNotebooks(answers, new Date('2026-12-14T03:00:00.000Z'))).toHaveLength(
      1,
    )
  })
})

describe('currentWeekErrors', () => {
  it('conta as questões erradas da semana em andamento, sem repetir (§5.6)', () => {
    const answers = [
      answer(Q1, '2026-12-09T12:00:00.000Z', false),
      answer(Q2, '2026-12-15T12:00:00.000Z', false),
      answer(Q2, '2026-12-15T13:00:00.000Z', false),
      answer(Q3, '2026-12-16T12:00:00.000Z', true),
    ]

    expect(currentWeekErrors(answers, new Date('2026-12-16T15:00:00.000Z'))).toEqual({
      weekStart: '2026-12-14',
      wrongQuestions: 1,
    })
  })

  it('conta a resposta da semana gravada depois do instante (o Início ancora o relógio)', () => {
    const answers = [
      answer(Q1, '2026-12-16T18:00:00.000Z', false),
      answer(Q2, '2026-12-21T03:00:00.000Z', false),
    ]

    expect(currentWeekErrors(answers, new Date('2026-12-16T15:00:00.000Z')).wrongQuestions).toBe(1)
  })
})
