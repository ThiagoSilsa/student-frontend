import { describe, expect, it } from 'vitest'

import { flashcardsSearchSchema } from './flashcards-search.schema'

const TOPIC = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'

describe('flashcardsSearchSchema (regras de Flashcards, §5.1)', () => {
  it('lê a sessão do dia e a de um assunto', () => {
    expect(flashcardsSearchSchema.parse({ study: 'today' })).toEqual({
      study: 'today',
      topicId: undefined,
    })
    expect(flashcardsSearchSchema.parse({ study: 'topic', topicId: TOPIC })).toEqual({
      study: 'topic',
      topicId: TOPIC,
    })
  })

  it('sem sessão, mostra o baralho; valores errados só somem', () => {
    expect(flashcardsSearchSchema.parse({})).toEqual({ study: undefined, topicId: undefined })
    expect(flashcardsSearchSchema.parse({ study: 'all', topicId: 'x' })).toEqual({
      study: undefined,
      topicId: undefined,
    })
  })

  it('a sessão de assunto sem assunto sai; a sessão do dia não leva assunto', () => {
    expect(flashcardsSearchSchema.parse({ study: 'topic' })).toEqual({
      study: undefined,
      topicId: undefined,
    })
    expect(flashcardsSearchSchema.parse({ study: 'today', topicId: TOPIC })).toEqual({
      study: 'today',
      topicId: undefined,
    })
  })

  it('sem sessão, guarda o assunto e as disciplinas abertas do baralho (§2.4)', () => {
    expect(flashcardsSearchSchema.parse({ topicId: TOPIC })).toEqual({
      study: undefined,
      topicId: TOPIC,
      open: undefined,
    })
    expect(flashcardsSearchSchema.parse({ open: [TOPIC, 'x'] })).toEqual({
      study: undefined,
      topicId: undefined,
      open: [TOPIC],
    })
  })
})
