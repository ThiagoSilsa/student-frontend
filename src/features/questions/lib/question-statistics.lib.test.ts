import { describe, expect, it } from 'vitest'

import { buildStatisticsView } from './question-statistics.lib'

const QUESTION = 'dc8acdc4-29d1-5afb-8806-8b0cb6fc07f8'

describe('buildStatisticsView', () => {
  it('calcula a taxa de acerto e a parte de cada alternativa (regras de Questões, §7)', () => {
    const view = buildStatisticsView(
      { questionId: QUESTION, totalAnswers: 200, choiceCounts: [20, 110, 50, 20] },
      1,
      4,
    )

    expect(view.accuracy).toBe(55)
    expect(view.alternatives.map((item) => item.percent)).toEqual([10, 55, 25, 10])
    expect(view.alternatives.filter((item) => item.correct).map((item) => item.index)).toEqual([1])
  })

  it('sem resposta, a taxa fica vazia e as partes em zero', () => {
    const view = buildStatisticsView(
      { questionId: QUESTION, totalAnswers: 0, choiceCounts: [] },
      0,
      5,
    )

    expect(view.accuracy).toBeNull()
    expect(view.alternatives).toHaveLength(5)
    expect(view.alternatives.every((item) => item.percent === 0 && item.count === 0)).toBe(true)
  })
})
