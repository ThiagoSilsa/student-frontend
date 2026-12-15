import { describe, expect, it } from 'vitest'

import type { StudyCatalog, Summary } from '#/shared/types/study-catalog.types'

import { questionSummaryRefs } from './question-summaries.lib'

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const ANGRA = uuid(901)
const SG = uuid(902)
const T_CRASE = uuid(1)
const T_LEITURA = uuid(2)
const S_OBRIGATORIA = uuid(11)
const S_PROIBIDA = uuid(12)
const S_INTERPRETACAO = uuid(21)

function summary(
  id: number,
  topicId: string,
  subtopicId: string | null,
  order: number,
  courseIds = [ANGRA],
): Summary {
  return {
    id: uuid(id),
    topicId,
    subtopicId,
    order,
    title: `Resumo ${id}`,
    articles: '',
    idea: 'Ideia',
    sections: [],
    pitfalls: [],
    mnemonic: null,
    courseIds,
  }
}

const CATALOG: Pick<StudyCatalog, 'summaries' | 'topics'> = {
  topics: [
    { id: T_CRASE, disciplineId: uuid(500), parentId: null, name: 'Crase', order: 1 },
    { id: T_LEITURA, disciplineId: uuid(500), parentId: null, name: 'Leitura', order: 2 },
  ],
  summaries: [
    summary(102, T_CRASE, S_PROIBIDA, 2),
    summary(101, T_CRASE, S_OBRIGATORIA, 1),
    summary(201, T_LEITURA, S_INTERPRETACAO, 1),
    summary(202, T_LEITURA, null, 2),
    summary(203, T_LEITURA, null, 3, [SG]),
  ],
}

const ids = (refs: { id: string }[]) => refs.map((ref) => ref.id)

describe('questionSummaryRefs (regras de Questões, §5.4)', () => {
  it('traz o resumo do subassunto da questão', () => {
    const refs = questionSummaryRefs({ topicIds: [T_CRASE], subtopicIds: [S_PROIBIDA] }, CATALOG, [
      ANGRA,
    ])
    expect(refs).toEqual([{ id: uuid(102), title: 'Resumo 102', topicName: 'Crase' }])
  })

  it('sem subassunto correspondente, traz os resumos do assunto, na ordem', () => {
    expect(
      ids(questionSummaryRefs({ topicIds: [T_CRASE], subtopicIds: [] }, CATALOG, [ANGRA])),
    ).toEqual([uuid(101), uuid(102)])
  })

  it('questão em dois assuntos: os do principal primeiro', () => {
    const refs = questionSummaryRefs(
      { topicIds: [T_LEITURA, T_CRASE], subtopicIds: [S_INTERPRETACAO, S_OBRIGATORIA] },
      CATALOG,
      [ANGRA],
    )
    expect(ids(refs)).toEqual([uuid(201), uuid(101)])
    expect(refs.map((ref) => ref.topicName)).toEqual(['Leitura', 'Crase'])
  })

  it('só os resumos dos cursos do aluno', () => {
    expect(
      ids(questionSummaryRefs({ topicIds: [T_LEITURA], subtopicIds: [] }, CATALOG, [ANGRA])),
    ).toEqual([uuid(201), uuid(202)])
    expect(
      ids(questionSummaryRefs({ topicIds: [T_LEITURA], subtopicIds: [] }, CATALOG, [SG])),
    ).toEqual([uuid(203)])
  })

  it('sem resumo, nenhum', () => {
    expect(questionSummaryRefs({ topicIds: [uuid(3)], subtopicIds: [] }, CATALOG, [ANGRA])).toEqual(
      [],
    )
  })

  it('o aluno sem curso vê os resumos de qualquer curso (§2.3, D57)', () => {
    expect(
      ids(questionSummaryRefs({ topicIds: [T_LEITURA], subtopicIds: [] }, CATALOG, [])),
    ).toEqual([uuid(201), uuid(202), uuid(203)])
  })

  it('o resumo que não está em curso nenhum nunca aparece', () => {
    const hidden = { ...CATALOG, summaries: [summary(301, T_CRASE, null, 1, [])] }
    expect(questionSummaryRefs({ topicIds: [T_CRASE], subtopicIds: [] }, hidden, [])).toEqual([])
  })
})
