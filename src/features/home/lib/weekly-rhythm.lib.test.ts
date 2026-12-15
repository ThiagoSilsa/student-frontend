import { describe, expect, it } from 'vitest'

import { rhythmDays, rhythmTooltipAlign, todayRates, weekTotal } from './weekly-rhythm.lib'

/** A semana de 14 a 20/12/2026, de segunda a domingo. */
const WEEK = [
  { date: '2026-12-14', answered: 10, correct: 8 },
  { date: '2026-12-15', answered: 0, correct: 0 },
  { date: '2026-12-16', answered: 20, correct: 15 },
  { date: '2026-12-17', answered: 5, correct: 5 },
  { date: '2026-12-18', answered: 0, correct: 0 },
  { date: '2026-12-19', answered: 0, correct: 0 },
  { date: '2026-12-20', answered: 0, correct: 0 },
]

describe('rhythmDays', () => {
  it('marca os dias passados, hoje e os que ainda não chegaram (regras do Início, §3.5)', () => {
    expect(rhythmDays(WEEK, '2026-12-17').map((day) => day.state)).toEqual([
      'past',
      'past',
      'past',
      'today',
      'future',
      'future',
      'future',
    ])
  })

  it('escala pela maior barra da semana e separa acertos e erros', () => {
    const [monday, tuesday, wednesday, thursday] = rhythmDays(WEEK, '2026-12-17')

    expect(wednesday).toMatchObject({
      heightPercent: 100,
      correct: 15,
      wrong: 5,
      correctPercent: 75,
    })
    expect(monday).toMatchObject({ heightPercent: 50, wrong: 2, correctPercent: 80 })
    expect(thursday).toMatchObject({ heightPercent: 25, wrong: 0, correctPercent: 100 })
    // O dia que passou sem resposta fica com zero, sem barra.
    expect(tuesday).toMatchObject({ answered: 0, heightPercent: 0, correctPercent: 0 })
  })

  it('não leva números no dia que ainda não chegou, nem altura', () => {
    const odd = WEEK.map((day) =>
      day.date === '2026-12-19' ? { ...day, answered: 40, correct: 40 } : day,
    )
    const saturday = rhythmDays(odd, '2026-12-17')[5]

    expect(saturday).toMatchObject({ state: 'future', answered: 0, heightPercent: 0 })
    // O dia futuro também não entra na escala.
    expect(rhythmDays(odd, '2026-12-17')[2].heightPercent).toBe(100)
  })

  it('na segunda sem resposta, a semana inteira fica sem barra', () => {
    const empty = WEEK.map((day) => ({ ...day, answered: 0, correct: 0 }))
    const days = rhythmDays(empty, '2026-12-14')

    expect(days[0].state).toBe('today')
    expect(days.every((day) => day.heightPercent === 0)).toBe(true)
  })
})

describe('weekTotal', () => {
  it('soma as respostas da semana até hoje', () => {
    expect(weekTotal(rhythmDays(WEEK, '2026-12-17'))).toBe(35)
  })
})

describe('todayRates', () => {
  it('dá as taxas de acerto e de erro, que somam 100 (§3.4)', () => {
    expect(todayRates(70, 61)).toEqual({ correctPercent: 87, wrongPercent: 13 })
    expect(todayRates(3, 1)).toEqual({ correctPercent: 33, wrongPercent: 67 })
    expect(todayRates(5, 5)).toEqual({ correctPercent: 100, wrongPercent: 0 })
  })

  it('não tem taxa sem resposta hoje', () => {
    expect(todayRates(0, 0)).toBeNull()
  })
})

describe('rhythmTooltipAlign (regras do Início, §3.7)', () => {
  it('alinha pelo lado de dentro nas pontas da semana e centra no meio', () => {
    expect(Array.from({ length: 7 }, (_, index) => rhythmTooltipAlign(index, 7))).toEqual([
      'start',
      'start',
      'center',
      'center',
      'center',
      'end',
      'end',
    ])
  })

  it('numa semana curta, a ponta da esquerda vence', () => {
    expect(rhythmTooltipAlign(0, 1)).toBe('start')
    expect(rhythmTooltipAlign(2, 3)).toBe('end')
  })
})
