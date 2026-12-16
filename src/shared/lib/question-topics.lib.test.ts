import { describe, expect, it } from 'vitest'

// Lib
import {
  hasAnyTopic,
  indexTopics,
  mainSubtopicId,
  mainTopicId,
  otherTopicPairs,
  questionDisciplineIds,
} from './question-topics.lib'

// Types
import type { Topic } from '#/shared/types/study-catalog.types'

/** Uma classificação pequena: Português (crase, leitura) e Constitucional (art. 5º). */
const topic = (id: string, disciplineId: string, parentId: string | null): Topic => ({
  id,
  disciplineId,
  parentId,
  name: id,
  order: 1,
})
const topics = indexTopics([
  topic('crase', 'pt', null),
  topic('crase-obrigatoria', 'pt', 'crase'),
  topic('crase-proibida', 'pt', 'crase'),
  topic('leitura', 'pt', null),
  topic('interpretacao', 'pt', 'leitura'),
  topic('cf5', 'const', null),
])

describe('assunto e subassunto principais (cursos e recorte, §4.4)', () => {
  it('o principal é o primeiro assunto da lista', () => {
    expect(mainTopicId({ topicIds: ['leitura', 'crase'], subtopicIds: [] })).toBe('leitura')
  })

  it('o subassunto principal é o primeiro cujo pai é o assunto principal', () => {
    const question = {
      topicIds: ['crase', 'leitura'],
      subtopicIds: ['interpretacao', 'crase-obrigatoria'],
    }
    expect(mainSubtopicId(question, topics)).toBe('crase-obrigatoria')
  })

  it('sem subassunto do assunto principal, não há subassunto principal', () => {
    const question = { topicIds: ['crase', 'leitura'], subtopicIds: ['interpretacao'] }
    expect(mainSubtopicId(question, topics)).toBeNull()
    expect(mainSubtopicId({ topicIds: ['crase'], subtopicIds: [] }, topics)).toBeNull()
  })
})

describe('questionDisciplineIds', () => {
  it('dois assuntos da mesma disciplina dão uma disciplina só', () => {
    expect(
      questionDisciplineIds({ topicIds: ['crase', 'leitura'], subtopicIds: [] }, topics),
    ).toEqual(['pt'])
  })

  it('assuntos de duas disciplinas dão as duas, a do principal primeiro', () => {
    expect(questionDisciplineIds({ topicIds: ['cf5', 'crase'], subtopicIds: [] }, topics)).toEqual([
      'const',
      'pt',
    ])
  })

  it('ignora o assunto que saiu da classificação', () => {
    expect(questionDisciplineIds({ topicIds: ['sumiu'], subtopicIds: [] }, topics)).toEqual([])
  })
})

describe('otherTopicPairs (regras de Questões, §4.14)', () => {
  it('questão de um assunto não tem outros', () => {
    expect(
      otherTopicPairs({ topicIds: ['crase'], subtopicIds: ['crase-obrigatoria'] }, topics),
    ).toEqual([])
  })

  it('o segundo assunto vem com o subassunto dele', () => {
    expect(
      otherTopicPairs(
        { topicIds: ['crase', 'leitura'], subtopicIds: ['crase-obrigatoria', 'interpretacao'] },
        topics,
      ),
    ).toEqual([{ topicId: 'leitura', subtopicId: 'interpretacao' }])
  })

  it('o segundo assunto sem subassunto vem sozinho', () => {
    expect(
      otherTopicPairs({ topicIds: ['crase', 'cf5'], subtopicIds: ['crase-obrigatoria'] }, topics),
    ).toEqual([{ topicId: 'cf5', subtopicId: null }])
  })

  it('outro subassunto do assunto principal também entra', () => {
    expect(
      otherTopicPairs(
        { topicIds: ['crase'], subtopicIds: ['crase-obrigatoria', 'crase-proibida'] },
        topics,
      ),
    ).toEqual([{ topicId: 'crase', subtopicId: 'crase-proibida' }])
  })
})

describe('hasAnyTopic (regras de Questões, §3.9)', () => {
  const question = { topicIds: ['crase', 'leitura'], subtopicIds: [] }

  it('bate quando qualquer um dos assuntos da questão está na lista', () => {
    expect(hasAnyTopic(question, new Set(['leitura']))).toBe(true)
    expect(hasAnyTopic(question, new Set(['crase', 'cf5']))).toBe(true)
  })

  it('não bate sem nenhum em comum, nem com a lista vazia', () => {
    expect(hasAnyTopic(question, new Set(['cf5']))).toBe(false)
    expect(hasAnyTopic(question, new Set())).toBe(false)
  })
})
