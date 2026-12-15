import { describe, expect, it } from 'vitest'

// Lib
import { otherTopicLabels } from './question-trail.lib'

const portuguese = { id: '00000000-0000-4000-8000-000000000001', name: 'Língua Portuguesa' }
const constitutional = {
  id: '00000000-0000-4000-8000-000000000002',
  name: 'Direito Constitucional',
}
const item = (id: number, name: string) => ({
  id: `00000000-0000-4000-8000-0000000001${String(id).padStart(2, '0')}`,
  name,
})

describe('otherTopicLabels (regras de Questões, §4.14)', () => {
  it('questão de um assunto só não tem outros', () => {
    expect(otherTopicLabels({ discipline: portuguese, otherTopics: [] })).toEqual([])
  })

  it('escreve assunto › subassunto, sem a disciplina quando é a mesma', () => {
    expect(
      otherTopicLabels({
        discipline: portuguese,
        otherTopics: [
          { discipline: portuguese, topic: item(1, 'Leitura'), subtopic: item(2, 'Interpretação') },
          { discipline: portuguese, topic: item(3, 'Concordância'), subtopic: null },
        ],
      }),
    ).toEqual(['Leitura › Interpretação', 'Concordância'])
  })

  it('põe a disciplina na frente quando é outra', () => {
    expect(
      otherTopicLabels({
        discipline: portuguese,
        otherTopics: [{ discipline: constitutional, topic: item(4, 'Art. 5º'), subtopic: null }],
      }),
    ).toEqual(['Direito Constitucional › Art. 5º'])
  })
})
