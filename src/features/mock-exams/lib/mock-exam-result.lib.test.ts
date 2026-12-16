import { describe, expect, it } from 'vitest'

import type { AttemptQuestion } from '../types/mock-exams.types'

import {
  clampReview,
  formatPoints,
  percentOf,
  reviewAppearance,
  reviewStatus,
  splitDuration,
  timeStats,
} from './mock-exam-result.lib'

function question(choiceIndex: number | null): AttemptQuestion {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    code: 1,
    sectionName: 'Português',
    statement: 'Enunciado',
    alternatives: ['a', 'b', 'c', 'd'],
    choiceIndex,
    correction: {
      correctIndex: 2,
      article: '',
      excerpts: [],
      comment: 'Comentário',
      summaries: [],
    },
  }
}

describe('revisão (regras de Simulados, §7.2)', () => {
  it('diz se a questão ficou certa, errada ou em branco', () => {
    expect(reviewStatus(question(2))).toBe('correct')
    expect(reviewStatus(question(0))).toBe('wrong')
    expect(reviewStatus(question(null))).toBe('blank')
  })

  it('pinta a certa de verde e a marcada errada de vermelho', () => {
    const wrong = question(0)
    expect([0, 1, 2, 3].map((index) => reviewAppearance(index, wrong))).toEqual([
      'wrong',
      'idle',
      'correct',
      'idle',
    ])
    expect(reviewAppearance(2, question(null))).toBe('correct')
  })

  it('mantém a posição da revisão dentro da prova', () => {
    expect(clampReview(undefined, 60)).toBeNull()
    expect(clampReview(0, 60)).toBe(1)
    expect(clampReview(99, 60)).toBe(60)
    expect(clampReview(5, 0)).toBeNull()
  })
})

describe('tempos e números (§7.1)', () => {
  it('separa a duração em horas, minutos e segundos', () => {
    expect(splitDuration(3_725_400)).toEqual({ hours: 1, minutes: 2, seconds: 5 })
  })

  it('calcula o tempo gasto, a média e a média que a prova permite', () => {
    expect(
      timeStats({
        startedAt: '2026-12-14T13:00:00.000Z',
        finishedAt: '2026-12-14T15:00:00.000Z',
        durationMinutes: 300,
        questionCount: 60,
      }),
    ).toEqual({ spentMs: 7_200_000, averageMs: 120_000, allowedAverageMs: 300_000 })
  })

  it('arredonda a porcentagem e escreve os pontos no idioma', () => {
    expect(percentOf(41, 80)).toBe(51)
    expect(percentOf(0, 0)).toBe(0)
    expect(formatPoints(37.5, 'pt-BR')).toBe('37,5')
    expect(formatPoints(40, 'en-US')).toBe('40')
  })
})
