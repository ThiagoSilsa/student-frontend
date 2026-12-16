import { describe, expect, it } from 'vitest'

// Schemas
import { questionsSearchSchema } from './questions-search.schema'

const T1 = '20000000-0000-4000-8000-000000000001'
const T2 = '20000000-0000-4000-8000-000000000002'
const S1 = '30000000-0000-4000-8000-000000000001'

describe('questionsSearchSchema', () => {
  it('lê o escopo: só "Todas as questões" fica; o padrão e o inválido somem (§3.16)', () => {
    expect(questionsSearchSchema.parse({ scope: 'all', topicIds: [T1] })).toEqual({
      scope: 'all',
      topicIds: [T1],
    })
    expect(questionsSearchSchema.parse({ scope: 'course', topicIds: [T1] })).toEqual({
      topicIds: [T1],
    })
    expect(questionsSearchSchema.parse({ scope: 'x' })).toEqual({})
    expect(questionsSearchSchema.parse({ scope: 3 })).toEqual({})
  })

  it('lê cada filtro como lista, com o nome no plural (regras de Questões, §3.11)', () => {
    expect(
      questionsSearchSchema.parse({
        disciplineIds: ['d1', 'd2'],
        topicIds: [T1, T2],
        subtopicIds: [S1],
        origins: ['past_exam', 'original'],
        statuses: ['wrong', 'unanswered'],
      }),
    ).toEqual({
      disciplineIds: ['d1', 'd2'],
      topicIds: [T1, T2],
      subtopicIds: [S1],
      origins: ['past_exam', 'original'],
      statuses: ['wrong', 'unanswered'],
    })
  })

  it('aceita o valor único no nome do plural, como lista de um', () => {
    expect(questionsSearchSchema.parse({ topicIds: T1, years: 2025 })).toEqual({
      topicIds: [T1],
      years: ['2025'],
    })
  })

  it('converte o endereço antigo, no singular e com um valor (§3.11)', () => {
    expect(
      questionsSearchSchema.parse({
        topicId: T1,
        subtopicId: S1,
        year: 2026,
        difficulty: 'easy',
        status: 'wrong',
      }),
    ).toEqual({
      topicIds: [T1],
      subtopicIds: [S1],
      years: ['2026'],
      difficulties: ['easy'],
      statuses: ['wrong'],
    })
  })

  it('junta o nome antigo e o novo do mesmo filtro, sem repetir', () => {
    expect(questionsSearchSchema.parse({ topicIds: [T1], topicId: T2 })).toEqual({
      topicIds: [T1, T2],
    })
    expect(questionsSearchSchema.parse({ topicIds: [T1], topicId: T1 })).toEqual({
      topicIds: [T1],
    })
  })

  it('tira o valor errado sem derrubar os outros do mesmo filtro', () => {
    expect(
      questionsSearchSchema.parse({
        years: [2025, 99, 'x', '2024'],
        statuses: ['nada', 'wrong'],
        difficulties: ['easy', 'muito'],
        boards: ['', 'IDIB'],
        position: 'x',
        topicIds: [''],
      }),
    ).toEqual({
      years: ['2025', '2024'],
      statuses: ['wrong'],
      difficulties: ['easy'],
      boards: ['IDIB'],
    })
  })

  it('tira o filtro que vem num formato que não é texto, número nem lista', () => {
    expect(questionsSearchSchema.parse({ topicIds: { a: 1 }, statuses: ['wrong'] })).toEqual({
      statuses: ['wrong'],
    })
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

  it('tira o subassunto que vem sem nenhum assunto (§3.10)', () => {
    expect(questionsSearchSchema.parse({ subtopicIds: [S1] })).toEqual({})
    expect(questionsSearchSchema.parse({ subtopicId: S1 })).toEqual({})
    expect(questionsSearchSchema.parse({ topicIds: [T1], subtopicIds: [S1] })).toEqual({
      topicIds: [T1],
      subtopicIds: [S1],
    })
  })

  it('não inventa campos quando o endereço vem vazio', () => {
    const parsed = questionsSearchSchema.parse({})

    expect(parsed).toEqual({})
    expect(Object.keys(parsed)).toEqual([])
  })
})
