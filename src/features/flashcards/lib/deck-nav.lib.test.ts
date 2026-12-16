import { describe, expect, it } from 'vitest'

import { deckDisciplineTotals } from './deck-nav.lib'

const counts = (
  total: number,
  newCount: number,
  learning: number,
  mastered: number,
  due: number,
) => ({
  total,
  new: newCount,
  learning,
  mastered,
  due,
})

describe('deckDisciplineTotals (regras de Flashcards, §2.4)', () => {
  it('soma os assuntos e as contagens deles', () => {
    expect(
      deckDisciplineTotals({
        id: 'd1',
        name: 'Português',
        topics: [
          { id: 't1', name: 'Crase', counts: counts(10, 4, 3, 3, 2) },
          { id: 't2', name: 'Vírgula', counts: counts(5, 5, 0, 0, 0) },
        ],
      }),
    ).toEqual({ topics: 2, counts: counts(15, 9, 3, 3, 2) })
  })

  it('disciplina sem assunto dá zero', () => {
    expect(deckDisciplineTotals({ id: 'd9', name: 'Vazia', topics: [] })).toEqual({
      topics: 0,
      counts: counts(0, 0, 0, 0, 0),
    })
  })
})
