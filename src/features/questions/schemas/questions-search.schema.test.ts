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

  it('lê a posição como número inteiro a partir de 1 (§3.8)', () => {
    expect(questionsSearchSchema.parse({ position: '3' })).toEqual({ position: 3 })
    expect(questionsSearchSchema.parse({ position: 0 })).toEqual({})
  })

  it('lê a página e o tamanho 5, 10 ou 20; o resto some (§3.8)', () => {
    expect(questionsSearchSchema.parse({ page: '3', pageSize: '10' })).toEqual({
      page: 3,
      pageSize: 10,
    })
    expect(questionsSearchSchema.parse({ page: 2, pageSize: 5 })).toEqual({ page: 2, pageSize: 5 })
    for (const pageSize of [15, 0, 'x', 20.5, 100]) {
      expect(questionsSearchSchema.parse({ pageSize })).toEqual({})
    }
    for (const page of [0, -1, 'x', 1.5]) {
      expect(questionsSearchSchema.parse({ page })).toEqual({})
    }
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
