import { describe, expect, it } from 'vitest'

import {
  accuracyPercent,
  accuracyStatus,
  evolutionSeries,
  hasNoAnswers,
  isCurrentPeriod,
  accuracyBarParts,
  donutParts,
  donutShare,
  requestedOpenIds,
  subjectLinks,
} from './performance.lib'

describe('accuracyPercent (regras de Desempenho, §3)', () => {
  it('arredonda para inteiro e dá nulo sem resposta', () => {
    expect(accuracyPercent(2, 3)).toBe(67)
    expect(accuracyPercent(0, 5)).toBe(0)
    expect(accuracyPercent(0, 0)).toBeNull()
  })
})

describe('accuracyStatus (§4.3)', () => {
  it('não julga menos de 10 respostas', () => {
    expect(accuracyStatus({ correct: 9, answered: 9 })).toBe('few')
    expect(accuracyStatus({ correct: 0, answered: 0 })).toBe('few')
  })

  it('separa nas faixas de 70% e 50%, com as bordas para cima', () => {
    expect(accuracyStatus({ correct: 7, answered: 10 })).toBe('good')
    expect(accuracyStatus({ correct: 69, answered: 100 })).toBe('fair')
    expect(accuracyStatus({ correct: 5, answered: 10 })).toBe('fair')
    expect(accuracyStatus({ correct: 49, answered: 100 })).toBe('attention')
  })
})

describe('requestedOpenIds (§4.8 e §9)', () => {
  it('usa as abertas do endereço, e o link antigo só sem elas', () => {
    expect(requestedOpenIds({ open: ['d1'], disciplineId: 'd2' })).toEqual(['d1'])
    expect(requestedOpenIds({ open: [], disciplineId: 'd2' })).toEqual([])
    expect(requestedOpenIds({ disciplineId: 'd2' })).toEqual(['d2'])
    expect(requestedOpenIds({})).toBeUndefined()
  })
})

describe('subjectLinks (§4.10 e §4.21)', () => {
  const COURSE = 'course' as const

  it('na disciplina, filtra Questões pela disciplina e abre a disciplina no Aprendizado', () => {
    expect(
      subjectLinks({ id: 'd1', hasLearn: true, questionsScope: COURSE }, 'discipline'),
    ).toEqual({
      questions: { disciplineIds: ['d1'] },
      learn: { open: ['d1'] },
    })
  })

  it('no assunto, filtra pelo assunto e abre o assunto', () => {
    expect(subjectLinks({ id: 't1', hasLearn: true, questionsScope: COURSE }, 'topic')).toEqual({
      questions: { topicIds: ['t1'] },
      learn: { topicId: 't1' },
    })
  })

  it('dentro de "Fora do edital", abre "Todas as questões" com o filtro (§4.21)', () => {
    expect(
      subjectLinks({ id: 'd1', hasLearn: false, questionsScope: 'all' }, 'discipline'),
    ).toEqual({ questions: { scope: 'all', disciplineIds: ['d1'] }, learn: null })
    expect(subjectLinks({ id: 't1', hasLearn: true, questionsScope: 'all' }, 'topic')).toEqual({
      questions: { scope: 'all', topicIds: ['t1'] },
      learn: { topicId: 't1' },
    })
  })

  it('sem curso, o filtro vai sem escopo (§4.15)', () => {
    expect(subjectLinks({ id: 't1', hasLearn: false, questionsScope: null }, 'topic')).toEqual({
      questions: { topicIds: ['t1'] },
      learn: null,
    })
  })

  it('sem conteúdo no Aprendizado, não há "Estudar assunto"', () => {
    expect(
      subjectLinks({ id: 't1', hasLearn: false, questionsScope: COURSE }, 'topic').learn,
    ).toBeNull()
    expect(
      subjectLinks({ id: 'd1', hasLearn: false, questionsScope: COURSE }, 'discipline').learn,
    ).toBeNull()
  })
})

describe('donutParts (§4.7)', () => {
  it('separa acertos e erros, com a taxa', () => {
    expect(donutParts({ answered: 8, correct: 6 })).toEqual({
      correct: 6,
      wrong: 2,
      percent: 75,
      wrongPercent: 25,
    })
    // A fatia dos erros completa a taxa arredondada até 100 (§4.14).
    expect(donutParts({ answered: 3, correct: 2 })).toMatchObject({ percent: 67, wrongPercent: 33 })
  })

  it('sem resposta, a taxa é nula', () => {
    expect(donutParts({ answered: 0, correct: 0 })).toEqual({
      correct: 0,
      wrong: 0,
      percent: null,
      wrongPercent: null,
    })
  })
})

describe('evolução (§5)', () => {
  const evolution = {
    days: [
      { start: '2026-12-15', answered: 1, correct: 1 },
      { start: '2026-12-16', answered: 0, correct: 0 },
    ],
    weeks: [{ start: '2026-12-14', answered: 1, correct: 1 }],
  }

  it('escolhe a série e acha o período em andamento', () => {
    expect(evolutionSeries(evolution, 'week')).toBe(evolution.weeks)
    expect(evolutionSeries(evolution, 'day')).toBe(evolution.days)
    expect(isCurrentPeriod(evolution.days, '2026-12-16')).toBe(true)
    expect(isCurrentPeriod(evolution.days, '2026-12-15')).toBe(false)
    expect(isCurrentPeriod([], '2026-12-15')).toBe(false)
  })
})

describe('hasNoAnswers (§10)', () => {
  it('diz se o aluno ainda não respondeu', () => {
    const summary = {
      answered: 0,
      correct: 0,
      questions: 0,
      mockExams: 0,
      flashcardReviews: 0,
      summariesReviewed: 0,
    }
    expect(hasNoAnswers({ summary })).toBe(true)
    expect(hasNoAnswers({ summary: { ...summary, answered: 1 } })).toBe(false)
  })
})

describe('accuracyBarParts (§4.4 e §4.16)', () => {
  it('a barra é só a taxa, sobre o trilho; 0% fica com o trilho vazio e "0%"', () => {
    expect(accuracyBarParts({ correct: 2, answered: 3 })).toEqual({ percent: 67, accuracy: 67 })
    expect(accuracyBarParts({ correct: 0, answered: 4 })).toEqual({ percent: 0, accuracy: 0 })
  })

  it('sem resposta, o trilho fica vazio e a taxa é nula', () => {
    expect(accuracyBarParts({ correct: 0, answered: 0 })).toEqual({ percent: 0, accuracy: null })
  })
})

describe('donutShare (§4.14)', () => {
  it('escreve a fatia arredondada', () => {
    expect(donutShare(68, 261, 386)).toEqual({ value: 68, bound: null })
    expect(donutShare(100, 10, 10)).toEqual({ value: 100, bound: null })
    expect(donutShare(0, 0, 10)).toEqual({ value: 0, bound: null })
  })

  it('a parte com resposta nunca é 0%, e a que não tem todas nunca é 100%', () => {
    expect(donutShare(0, 1, 1000)).toEqual({ value: 1, bound: 'below' })
    expect(donutShare(100, 999, 1000)).toEqual({ value: 99, bound: 'above' })
  })

  it('sem resposta, nula', () => {
    expect(donutShare(null, 0, 0)).toBeNull()
  })
})
