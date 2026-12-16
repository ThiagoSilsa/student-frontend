import { describe, expect, it } from 'vitest'

import {
  allNotebookSources,
  appendQuestions,
  findNotebookSource,
  lastReset,
  notebookProgress,
  rankNotebookErrors,
  recoveredQuestionIds,
  solveTopicTarget,
  toNotebookDetail,
  toNotebookView,
  weeklyNotebookId,
} from './notebooks-mock.lib'

import type { NotebookRecord } from '#/shared/types/notebook.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'

const NOTEBOOK = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const OTHER = '6c1d3e9f-2a4b-4c7d-8e8f-9a0b1c2d3e4f'
const COURSE = '47bdfb74-2bd0-579f-a75c-b327f12ff762'
const Q1 = '11111111-1111-4111-8111-111111111111'
const Q2 = '22222222-2222-4222-8222-222222222222'
const Q3 = '33333333-3333-4333-8333-333333333333'

let sequence = 0

function answer(
  questionId: string,
  answeredAt: string,
  correct: boolean,
  notebookId: string | null = NOTEBOOK,
): QuestionAnswer {
  sequence += 1
  return {
    id: `aaaaaaaa-aaaa-4aaa-8aaa-${String(sequence).padStart(12, '0')}`,
    questionId,
    choiceIndex: correct ? 0 : 1,
    correct,
    answeredAt,
    origin: notebookId ? 'notebook' : 'questions',
    notebookId,
  }
}

function record(patch: Partial<NotebookRecord> = {}): NotebookRecord {
  return {
    id: NOTEBOOK,
    name: 'Revisão',
    source: 'filters',
    courseId: COURSE,
    filters: { difficulties: ['hard'] },
    questionIds: [Q1, Q2, Q3],
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
    ...patch,
  }
}

describe('notebookProgress', () => {
  it('conta só as respostas dadas no caderno, pela última a cada questão (regras de Cadernos, §4.4)', () => {
    const answers = [
      answer(Q1, '2026-12-11T10:00:00.000Z', false),
      answer(Q1, '2026-12-11T11:00:00.000Z', true),
      answer(Q2, '2026-12-11T12:00:00.000Z', false),
      // Em Questões e noutro caderno: não contam.
      answer(Q3, '2026-12-11T13:00:00.000Z', true, null),
      answer(Q3, '2026-12-11T14:00:00.000Z', true, OTHER),
    ]

    expect(
      notebookProgress({
        notebookId: NOTEBOOK,
        questionIds: [Q1, Q2, Q3],
        answers,
        since: '2026-12-10T12:00:00.000Z',
      }),
    ).toEqual({ progress: { answered: 2, correct: 1, wrong: 1 }, nextPosition: 3, solved: false })
  })

  it('depois do reinício, só contam as respostas novas (§4.5)', () => {
    const answers = [
      answer(Q1, '2026-12-11T10:00:00.000Z', true),
      answer(Q2, '2026-12-12T10:00:00.000Z', true),
    ]

    const summary = notebookProgress({
      notebookId: NOTEBOOK,
      questionIds: [Q1, Q2],
      answers,
      since: '2026-12-12T00:00:00.000Z',
    })

    expect(summary.progress).toEqual({ answered: 1, correct: 1, wrong: 0 })
    expect(summary.nextPosition).toBe(1)
  })

  it('resolvido com todas respondidas volta à primeira; o vazio não está resolvido (§4.2)', () => {
    const answers = [answer(Q1, '2026-12-11T10:00:00.000Z', true)]
    const since = '2026-12-10T00:00:00.000Z'

    expect(
      notebookProgress({ notebookId: NOTEBOOK, questionIds: [Q1], answers, since }),
    ).toMatchObject({ solved: true, nextPosition: 1 })
    expect(
      notebookProgress({ notebookId: NOTEBOOK, questionIds: [], answers, since }),
    ).toMatchObject({ solved: false, nextPosition: 1, progress: { answered: 0 } })
  })

  it('a questão tirada do caderno sai do progresso (§4.6)', () => {
    const answers = [answer(Q1, '2026-12-11T10:00:00.000Z', true)]

    expect(
      notebookProgress({
        notebookId: NOTEBOOK,
        questionIds: [Q2],
        answers,
        since: '2026-12-10T00:00:00.000Z',
      }).progress.answered,
    ).toBe(0)
  })
})

describe('lastReset', () => {
  it('dá o reinício mais recente do caderno, ou nulo', () => {
    const resets = [
      { notebookId: NOTEBOOK, resetAt: '2026-12-11T10:00:00.000Z' },
      { notebookId: NOTEBOOK, resetAt: '2026-12-12T10:00:00.000Z' },
      { notebookId: OTHER, resetAt: '2026-12-13T10:00:00.000Z' },
    ]

    expect(lastReset(NOTEBOOK, resets)).toBe('2026-12-12T10:00:00.000Z')
    expect(lastReset(Q1, resets)).toBeNull()
  })
})

describe('toNotebookView / toNotebookDetail', () => {
  it('mostra o caderno do aluno com o curso de origem (§6.2)', () => {
    const view = toNotebookView({
      source: { kind: 'custom', record: record() },
      answers: [],
      resets: [],
      courses: [{ id: COURSE, name: 'GCM de Angra dos Reis' }],
    })

    expect(view).toMatchObject({
      id: NOTEBOOK,
      kind: 'custom',
      name: 'Revisão',
      weekStart: null,
      source: 'filters',
      course: { id: COURSE, name: 'GCM de Angra dos Reis' },
      questionCount: 3,
      recoveredCount: null,
      resetAt: null,
    })
    expect(view).not.toHaveProperty('questionIds')
  })

  it('o caderno de erros nasce no fechamento, sem nome, com a semana (§5.4)', () => {
    const detail = toNotebookDetail({
      source: {
        kind: 'weekly_errors',
        content: {
          weekStart: '2026-12-07',
          weekEnd: '2026-12-13',
          closedAt: '2026-12-14T03:00:00.000Z',
          questionIds: [Q2, Q1],
        },
      },
      answers: [],
      resets: [],
      courses: [],
    })

    expect(detail).toMatchObject({
      id: weeklyNotebookId('2026-12-07'),
      kind: 'weekly_errors',
      name: null,
      weekStart: '2026-12-07',
      source: null,
      course: null,
      createdAt: '2026-12-14T03:00:00.000Z',
      questionIds: [Q2, Q1],
    })
  })
})

describe('allNotebookSources / findNotebookSource', () => {
  it('traz os do aluno, do mais recente, e depois os de erros das semanas fechadas (§6.1)', () => {
    const older = record({ id: OTHER, createdAt: '2026-12-01T12:00:00.000Z' })
    const answers = [answer(Q1, '2026-12-09T12:00:00.000Z', false, null)]

    const sources = allNotebookSources([older, record()], answers, new Date('2026-12-16T12:00:00Z'))

    expect(sources.map((source) => source.kind)).toEqual(['custom', 'custom', 'weekly_errors'])
    expect(findNotebookSource(sources, weeklyNotebookId('2026-12-07'))?.kind).toBe('weekly_errors')
    expect(findNotebookSource(sources, OTHER)).toMatchObject({ record: { id: OTHER } })
    expect(findNotebookSource(sources, Q3)).toBeUndefined()
  })
})

describe('appendQuestions', () => {
  it('acrescenta no fim, sem repetir (§2.4 e §3.4)', () => {
    expect(appendQuestions([Q1, Q2], [Q2, Q3])).toEqual([Q1, Q2, Q3])
  })
})

describe('weeklyNotebookId', () => {
  it('é estável por semana', () => {
    expect(weeklyNotebookId('2026-12-07')).toBe(weeklyNotebookId('2026-12-07'))
    expect(weeklyNotebookId('2026-12-07')).not.toBe(weeklyNotebookId('2026-11-30'))
  })
})

// A semana de 07/12 a 13/12 vai de 07/12 03:00Z a 14/12 03:00Z (Brasília, UTC−3).
const WEEK = { weekStart: '2026-12-07', questionIds: [Q1, Q2, Q3] }

describe('recoveredQuestionIds (regras de Cadernos, §6.5)', () => {
  it('a questão acertada depois do último erro na semana, em qualquer origem, está recuperada', () => {
    const answers = [
      answer(Q1, '2026-12-08T12:00:00.000Z', false, null),
      // Acerto em Questões, depois da semana.
      answer(Q1, '2026-12-15T12:00:00.000Z', true, null),
      // Errada, acertada e errada de novo na semana: vale o último erro.
      answer(Q2, '2026-12-08T12:00:00.000Z', false, null),
      answer(Q2, '2026-12-09T12:00:00.000Z', true, OTHER),
      answer(Q2, '2026-12-10T12:00:00.000Z', false, null),
      // Acerto antes do erro não recupera.
      answer(Q3, '2026-12-07T12:00:00.000Z', true, null),
      answer(Q3, '2026-12-11T12:00:00.000Z', false, null),
    ]
    expect([...recoveredQuestionIds(WEEK, answers)]).toEqual([Q1])
  })

  it('errar de novo depois do acerto não desfaz, e o acerto no mesmo instante não conta', () => {
    const answers = [
      answer(Q1, '2026-12-08T12:00:00.000Z', false, null),
      answer(Q1, '2026-12-09T12:00:00.000Z', true, null),
      answer(Q1, '2026-12-16T12:00:00.000Z', false, null),
      answer(Q2, '2026-12-08T12:00:00.000Z', false, null),
      answer(Q2, '2026-12-08T12:00:00.000Z', true, null),
    ]
    expect([...recoveredQuestionIds(WEEK, answers)]).toEqual([Q1])
  })

  it('um erro de outra semana não é o erro do caderno', () => {
    const answers = [
      answer(Q1, '2026-12-15T12:00:00.000Z', false, null),
      answer(Q1, '2026-12-16T12:00:00.000Z', true, null),
    ]
    expect(recoveredQuestionIds(WEEK, answers).size).toBe(0)
    expect(recoveredQuestionIds(WEEK, []).size).toBe(0)
  })

  it('a vista do caderno de erros conta as recuperadas (§6.5)', () => {
    const view = toNotebookView({
      source: {
        kind: 'weekly_errors',
        content: {
          weekStart: '2026-12-07',
          weekEnd: '2026-12-13',
          closedAt: '2026-12-14T03:00:00.000Z',
          questionIds: [Q1, Q2],
        },
      },
      answers: [
        answer(Q1, '2026-12-08T12:00:00.000Z', false, null),
        answer(Q1, '2026-12-15T12:00:00.000Z', true, null),
        answer(Q2, '2026-12-08T12:00:00.000Z', false, null),
      ],
      resets: [],
      courses: [],
    })
    expect(view.recoveredCount).toBe(1)
  })
})

const DISCIPLINE = '44444444-4444-4444-8444-444444444444'
const TOPIC_A = '55555555-5555-4555-8555-555555555555'
const TOPIC_B = '66666666-6666-4666-8666-666666666666'
const OTHER_COURSE = '77777777-7777-4777-8777-777777777777'

const SUBTOPIC = '88888888-8888-4888-8888-888888888888'
const SUMMARY_1 = '99999999-9999-4999-8999-999999999991'
const SUMMARY_2 = '99999999-9999-4999-8999-999999999992'

type Catalog = Parameters<typeof rankNotebookErrors>[0]['catalog']

/** Uma questão do catálogo, só com o que a ordem lê. */
function question(
  id: string,
  code: number,
  topicIds: string[],
  courseIds: string[],
  subtopicIds: string[] = [],
) {
  return { id, code, topicIds, courseIds, subtopicIds } as unknown as Catalog['questions'][number]
}

/** Um resumo do catálogo, só com o que "Estudar assunto" lê. */
function catalogSummary(id: string, topicId: string, subtopicId: string | null, order: number) {
  return {
    id,
    topicId,
    subtopicId,
    order,
    courseIds: [COURSE],
  } as unknown as Catalog['summaries'][number]
}

const CATALOG = {
  disciplines: [{ id: DISCIPLINE, name: 'Português', shortName: 'Port.', order: 1 }],
  topics: [
    { id: TOPIC_A, disciplineId: DISCIPLINE, parentId: null, name: 'Crase', order: 1 },
    { id: TOPIC_B, disciplineId: DISCIPLINE, parentId: null, name: 'Concordância', order: 2 },
  ],
  questions: [
    question(Q1, 100001, [TOPIC_A], [COURSE], [SUBTOPIC]),
    question(Q2, 100002, [TOPIC_B, TOPIC_A], [COURSE]),
    question(Q3, 100003, [TOPIC_B], [OTHER_COURSE]),
  ],
  // Crase tem dois resumos, o segundo do subassunto de Q1; Concordância não tem conteúdo.
  summaries: [
    catalogSummary(SUMMARY_1, TOPIC_A, null, 1),
    catalogSummary(SUMMARY_2, TOPIC_A, SUBTOPIC, 2),
  ],
  mindMaps: [],
  // O edital do curso cobra só a Crase, numa seção com o nome do edital (§5.12).
  courses: [
    {
      id: COURSE,
      syllabus: [
        {
          id: '00000000-0000-4000-8000-00000000c0a1',
          name: 'Língua Portuguesa',
          shortName: 'Português',
          order: 1,
          topics: [{ topicId: TOPIC_A, articles: null }],
        },
      ],
    } as unknown as Catalog['courses'][number],
  ],
} satisfies Catalog

describe('rankNotebookErrors (regras de Cadernos, §5.7 e §5.9)', () => {
  const answers = [
    answer(Q1, '2026-12-08T12:00:00.000Z', false, null),
    answer(Q2, '2026-11-30T12:00:00.000Z', false, null),
    answer(Q2, '2026-12-08T12:00:00.000Z', false, null),
    answer(Q3, '2026-12-09T12:00:00.000Z', false, null),
    answer(Q3, '2026-12-10T12:00:00.000Z', true, null),
  ]

  it('ordena pelo total de erros do histórico e, no empate, pelo erro mais recente', () => {
    const items = rankNotebookErrors({ content: WEEK, answers, catalog: CATALOG, courseId: COURSE })
    expect(items.map((item) => [item.code, item.errorCount, item.position])).toEqual([
      [100002, 2, 2],
      [100003, 1, 3],
      [100001, 1, 1],
    ])
    expect(items[0].lastErrorAt).toBe('2026-12-08T12:00:00.000Z')
    expect(items.map((item) => item.recovered)).toEqual([false, true, false])
  })

  it('leva o assunto principal, com as questões do curso que o têm entre os seus', () => {
    const items = rankNotebookErrors({ content: WEEK, answers, catalog: CATALOG, courseId: COURSE })
    const byCode = new Map(items.map((item) => [item.code, item.topic]))
    // Crase: Q1 (principal) e Q2 (não principal), as duas no curso.
    expect(byCode.get(100001)).toEqual({
      id: TOPIC_A,
      name: 'Crase',
      // §5.12: a disciplina do edital do curso.
      disciplineName: 'Língua Portuguesa',
      questionsScope: 'course',
      questionCount: 2,
      learn: { summaryId: SUMMARY_2 },
    })
    // Concordância no curso: só Q2 (Q3 é de outro curso); fora do edital, mas com questão no curso.
    expect(byCode.get(100003)?.questionCount).toBe(1)
    expect(byCode.get(100003)?.questionsScope).toBe('course')
    // §5.12: fora do edital do curso, a disciplina do sistema.
    expect(byCode.get(100003)?.disciplineName).toBe('Português')
  })

  it('"Estudar assunto" abre o resumo do subassunto, o assunto sem ele, e some sem conteúdo (§5.10)', () => {
    const items = rankNotebookErrors({ content: WEEK, answers, catalog: CATALOG, courseId: COURSE })
    const byCode = new Map(items.map((item) => [item.code, item.topic.learn]))
    expect(byCode.get(100001)).toEqual({ summaryId: SUMMARY_2 })
    // Q2: principal é Concordância, sem resumo nem mapa no curso.
    expect(byCode.get(100002)).toBeNull()
    const withMap = rankNotebookErrors({
      content: WEEK,
      answers,
      catalog: {
        ...CATALOG,
        mindMaps: [
          { topicId: TOPIC_B, courseIds: [COURSE] } as unknown as Catalog['mindMaps'][number],
        ],
      },
      courseId: COURSE,
    })
    // Só com o mapa, abre o assunto, sem resumo.
    expect(withMap.find((item) => item.code === 100002)?.topic.learn).toEqual({ summaryId: null })
    // Conteúdo de outro curso não conta.
    const elsewhere = rankNotebookErrors({
      content: WEEK,
      answers,
      catalog: CATALOG,
      courseId: OTHER_COURSE,
    })
    expect(elsewhere.every((item) => item.topic.learn === null)).toBe(true)
  })

  it('sem curso, conta no catálogo inteiro (§5.11), sem "Estudar assunto" (§5.13); questão fora do catálogo sai', () => {
    const items = rankNotebookErrors({
      content: { ...WEEK, questionIds: [Q1, OTHER] },
      answers,
      catalog: CATALOG,
      courseId: null,
    })
    expect(items).toHaveLength(1)
    expect(items[0].topic.disciplineName).toBe('Português')
    // Q1 e Q2 têm Crase, no curso; sem curso também, e Q3 é de outro curso e não tem Crase.
    expect(items[0].topic.questionCount).toBe(2)
    // §5.14 (D70): sem curso, Questões já é o catálogo inteiro, e o link vai sem escopo.
    expect(items[0].topic.questionsScope).toBeNull()
    // §5.13 (D68): o Aprendizado pede um curso, e o servidor manda a ausência.
    expect(items[0].topic.learn).toBeNull()
  })

  it('com curso sem questão do assunto, "Resolver o assunto" vai a "Todas", com o catálogo inteiro (§5.14)', () => {
    const items = rankNotebookErrors({
      content: WEEK,
      answers,
      catalog: CATALOG,
      courseId: OTHER_COURSE,
    })
    const byCode = new Map(items.map((item) => [item.code, item.topic]))
    // Crase não tem questão no outro curso: Q1 e Q2, do catálogo inteiro.
    expect(byCode.get(100001)).toMatchObject({ questionsScope: 'all', questionCount: 2 })
    // Concordância tem Q3 no outro curso: continua em "Meu curso".
    expect(byCode.get(100003)).toMatchObject({ questionsScope: 'course', questionCount: 1 })
  })

  it('sem curso, a questão de qualquer curso conta, e a que não está em curso nenhum não', () => {
    const catalog = {
      ...CATALOG,
      questions: [
        ...CATALOG.questions,
        question('00000000-0000-4000-8000-0000000000e1', 100010, [TOPIC_A], [OTHER_COURSE]),
        question('00000000-0000-4000-8000-0000000000e2', 100011, [TOPIC_A], []),
      ],
    }
    const [item] = rankNotebookErrors({
      content: { ...WEEK, questionIds: [Q1] },
      answers,
      catalog,
      courseId: null,
    })
    expect(item.topic.questionCount).toBe(3)
  })
})

describe('solveTopicTarget (regras de Cadernos, §5.9 e §5.14)', () => {
  it('com questão no curso, "Meu curso" com a conta do curso', () => {
    expect(solveTopicTarget(CATALOG, COURSE, TOPIC_B)).toEqual({
      questionsScope: 'course',
      questionCount: 1,
    })
  })

  it('sem questão no curso, "Todas as questões" com a conta do catálogo inteiro', () => {
    expect(solveTopicTarget(CATALOG, OTHER_COURSE, TOPIC_A)).toEqual({
      questionsScope: 'all',
      questionCount: 2,
    })
  })

  it('sem questão em curso nenhum, "Todas" com zero, e o botão fica desabilitado', () => {
    const catalog = { questions: [question(Q1, 100001, [TOPIC_A], [])] }
    expect(solveTopicTarget(catalog, COURSE, TOPIC_A)).toEqual({
      questionsScope: 'all',
      questionCount: 0,
    })
  })

  it('sem curso, o catálogo inteiro, sem escopo', () => {
    expect(solveTopicTarget(CATALOG, null, TOPIC_B)).toEqual({
      questionsScope: null,
      questionCount: 2,
    })
  })
})
