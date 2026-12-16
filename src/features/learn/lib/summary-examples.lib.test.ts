import { describe, expect, it } from 'vitest'

import { hasPracticeExamples } from './summary-examples.lib'

import type { LearnSummary } from '../types/learn.types'

const BASE: LearnSummary = {
  id: '7d2e4f0a-3b5c-4d8e-9f0a-0b1c2d3e4f5a',
  order: 1,
  title: 'Resumo',
  articles: 'Art. 1º',
  idea: 'Ideia',
  sections: [{ title: 'Seção', items: [{ text: 'Ponto', article: null, excerpts: [] }] }],
  pitfalls: [],
  mnemonic: null,
  pointCount: 1,
  review: null,
  practice: { topicId: '7d2e4f0a-3b5c-4d8e-9f0a-0b1c2d3e4f5a', subtopicId: null, questionCount: 0 },
}

describe('hasPracticeExamples (regras de Aprendizado, §3.5)', () => {
  it('acha a história no ponto, na seção ou na pegadinha', () => {
    expect(hasPracticeExamples([BASE])).toBe(false)
    expect(
      hasPracticeExamples([
        {
          ...BASE,
          sections: [
            { title: 'S', items: [{ text: 'P', article: null, excerpts: [], example: 'Caso' }] },
          ],
        },
      ]),
    ).toBe(true)
    expect(hasPracticeExamples([{ ...BASE, sections: [{ title: 'S', example: 'Caso' }] }])).toBe(
      true,
    )
    expect(
      hasPracticeExamples([
        { ...BASE, pitfalls: [{ text: 'P', article: null, excerpts: [], example: 'Caso' }] },
      ]),
    ).toBe(true)
  })

  it('sem resumo, nenhuma história', () => {
    expect(hasPracticeExamples([])).toBe(false)
  })
})
