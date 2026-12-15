import { describe, expect, it } from 'vitest'

import { questionCardDomId } from './question-dom.lib'

describe('questionCardDomId (regras de Questões, §4.11)', () => {
  it('monta um id estável e seguro para o seletor', () => {
    expect(questionCardDomId('5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e')).toBe(
      'question-card-5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e',
    )
    expect(questionCardDomId('a b"c')).toBe('question-card-abc')
  })
})
