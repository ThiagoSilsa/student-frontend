import { describe, expect, it } from 'vitest'

// Schemas
import { questionsSearchSchema } from './questions-search.schema'

describe('questionsSearchSchema', () => {
  it('aceita o ano como número, que é como o roteador lê ?year=2026', () => {
    expect(questionsSearchSchema.parse({ year: 2026 })).toEqual({ year: '2026' })
    expect(questionsSearchSchema.parse({ year: '2025' })).toEqual({ year: '2025' })
  })

  it('tira o valor errado sem derrubar os outros', () => {
    expect(
      questionsSearchSchema.parse({
        year: 99,
        status: 'nada',
        difficulty: 'easy',
        position: 'x',
        topicId: '',
      }),
    ).toEqual({ difficulty: 'easy' })
  })

  it('lê a posição como número inteiro a partir de 1', () => {
    expect(questionsSearchSchema.parse({ position: '3' })).toEqual({ position: 3 })
    expect(questionsSearchSchema.parse({ position: 0 })).toEqual({})
  })

  it('tira o subassunto que vem sem o assunto', () => {
    expect(questionsSearchSchema.parse({ subtopicId: 's1' })).toEqual({})
    expect(questionsSearchSchema.parse({ topicId: 't1', subtopicId: 's1' })).toEqual({
      topicId: 't1',
      subtopicId: 's1',
    })
  })

  it('não inventa campos quando o endereço vem vazio', () => {
    expect(questionsSearchSchema.parse({})).toEqual({})
  })
})
