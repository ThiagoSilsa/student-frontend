import { beforeAll, describe, expect, it } from 'vitest'

// Mocks
import { parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'

// Schemas
import { quizCorrectionSchema, quizDetailSchema, quizListSchema } from '../schemas/quiz.schema'

// Lib
import {
  buildItemStates,
  buildQuizCorrection,
  buildQuizDetail,
  buildQuizList,
  findQuizItem,
  isPossibleAnswer,
  quizDisciplineOf,
  quizStatsOf,
} from './quiz-mock.lib'

// Types
import type { QuizAnswer } from '#/shared/types/student-activity.types'
import type { ChoiceQuiz, ClassifyQuiz, StudyCatalog } from '#/shared/types/study-catalog.types'

let catalog: StudyCatalog
let classify: ClassifyQuiz
let choice: ChoiceQuiz
let angra: string
let freeCourse: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  const found = catalog.quizzes.find((quiz) => quiz.kind === 'classify')
  const other = catalog.quizzes.find((quiz) => quiz.kind === 'choice')
  if (!found || !other) throw new Error('a amostra precisa dos dois tipos de quiz')
  classify = found
  choice = other
  angra = catalog.courses[0].id
  freeCourse = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
})

let sequence = 0

function answer(
  quizId: string,
  itemId: string,
  given: string,
  correct: boolean,
  at: string,
): QuizAnswer {
  sequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    quizId,
    itemId,
    answer: given,
    correct,
    answeredAt: at,
  }
}

describe('buildItemStates e quizStatsOf (regras de Quiz, §6.2)', () => {
  it('vale a última resposta: certa domina, errada fica pendente', () => {
    const [first, second] = classify.items
    const states = buildItemStates(classify, [
      answer(classify.id, first.id, 'D', false, '2026-12-10T12:00:00.000Z'),
      answer(classify.id, first.id, first.answer, true, '2026-12-11T12:00:00.000Z'),
      answer(classify.id, second.id, second.answer, true, '2026-12-10T12:00:00.000Z'),
      answer(classify.id, second.id, 'X', false, '2026-12-12T12:00:00.000Z'),
      // Outro quiz não conta.
      answer(choice.id, choice.items[0].id, 'x', true, '2026-12-12T12:00:00.000Z'),
    ])
    expect(states.get(first.id)).toEqual({ attempts: 2, mastered: true, pendingError: false })
    expect(states.get(second.id)).toEqual({ attempts: 2, mastered: false, pendingError: true })
    expect(quizStatsOf(classify, states)).toEqual({
      itemCount: classify.items.length,
      seen: 2,
      mastered: 1,
      pendingErrors: 1,
      answers: 4,
    })
  })

  it('lê fora de ordem pela data', () => {
    const item = classify.items[0]
    const states = buildItemStates(classify, [
      answer(classify.id, item.id, 'X', false, '2026-12-12T12:00:00.000Z'),
      answer(classify.id, item.id, item.answer, true, '2026-12-10T12:00:00.000Z'),
    ])
    expect(states.get(item.id)?.pendingError).toBe(true)
  })

  it('sem resposta, tudo zero', () => {
    expect(quizStatsOf(choice, new Map())).toMatchObject({ seen: 0, mastered: 0, answers: 0 })
  })
})

describe('buildQuizList (§2.2)', () => {
  it('agrupa os quizzes do curso pelas disciplinas do edital, na ordem dele (§2.8)', () => {
    const list = quizListSchema.parse(buildQuizList(catalog, angra, []))
    const sections = catalog.courses[0].syllabus.map((section) => section.id)
    const positions = list.data.map((group) => sections.indexOf(group.disciplineId))
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(list.data.flatMap((group) => group.quizzes)).toHaveLength(4)
  })

  it('o quiz do SUSP fica em Direito Constitucional em Angra e em Conhecimentos Específicos em São Gonçalo (§2.8)', () => {
    const susp = catalog.quizzes.find((quiz) => quiz.name.startsWith('SUSP'))
    const sg = catalog.courses.find((course) => course.shortName === 'GM São Gonçalo')?.id ?? ''
    if (!susp) throw new Error('a amostra precisa do quiz do SUSP')
    const groupOf = (courseId: string) =>
      buildQuizList(catalog, courseId, []).data.find((group) =>
        group.quizzes.some((quiz) => quiz.id === susp.id),
      )?.disciplineName
    expect(groupOf(angra)).toBe('Direito Constitucional')
    expect(groupOf(sg)).toBe('Conhecimentos Específicos')
    expect(buildQuizDetail(catalog, susp, [], sg).disciplineName).toBe('Conhecimentos Específicos')
    // Sem curso, a disciplina do sistema do quiz.
    expect(buildQuizDetail(catalog, susp, []).disciplineName).toBe('Legislação da Guarda')
  })

  it('curso sem quiz dá lista vazia (§2.3)', () => {
    expect(buildQuizList(catalog, freeCourse, []).data).toEqual([])
  })

  it('sem curso, todos os quizzes que estão em algum curso (§2.6, D57)', () => {
    const list = quizListSchema.parse(buildQuizList(catalog, null, []))
    expect(list.data.flatMap((group) => group.quizzes)).toHaveLength(
      catalog.quizzes.filter((quiz) => quiz.courseIds.length > 0).length,
    )
  })
})

describe('quizDisciplineOf (§2.8; cursos e recorte, §5.18)', () => {
  it('com o assunto fora do edital, a disciplina do sistema do quiz, depois das seções', () => {
    const scheme = {
      courseId: 'curso',
      disciplineOf: () => ({
        id: 'sistema',
        name: 'Sistema',
        shortName: 'Sistema',
        order: 9,
        outOfSyllabus: true,
      }),
      isInSyllabus: () => false,
      questionDisciplineIds: () => [],
      compareTopics: () => 0,
    }
    const quiz = { disciplineId: catalog.disciplines[0].id, topicIds: ['assunto'] }
    expect(quizDisciplineOf(catalog, scheme, quiz)).toEqual({
      id: catalog.disciplines[0].id,
      name: catalog.disciplines[0].name,
      order: 1000 + catalog.disciplines[0].order,
    })
    expect(quizDisciplineOf(catalog, scheme, { ...quiz, disciplineId: 'nenhuma' })).toBeNull()
  })
})

describe('buildQuizDetail (§4; ADR 0005, decisão 4)', () => {
  it('não entrega a resposta, a dica, o artigo nem os gêmeos', () => {
    const detail = quizDetailSchema.parse(buildQuizDetail(catalog, classify, []))
    const raw = JSON.stringify(detail.items)
    expect(raw).not.toContain('"answer"')
    expect(raw).not.toContain('"hint"')
    expect(raw).not.toContain('"article"')
    expect(raw).not.toContain('twinIds')
    expect(detail.kind).toBe('classify')
  })

  it('no escolher, não entrega a resposta nem as explicações', () => {
    const detail = quizDetailSchema.parse(buildQuizDetail(catalog, choice, []))
    const raw = JSON.stringify(detail.items)
    expect(raw).not.toContain('"answer"')
    expect(raw).not.toContain('wrongOptions')
    expect(raw).not.toContain('excerpts')
    expect(detail.kind === 'choice' && detail.items[0].options.length).toBeGreaterThan(1)
  })

  it('domínio por lista (classificar) e por grupo (escolher), na ordem do quiz (§4.3)', () => {
    const item = classify.items[0]
    const detail = buildQuizDetail(catalog, classify, [
      answer(classify.id, item.id, item.answer, true, '2026-12-10T12:00:00.000Z'),
    ])
    expect(detail.breakdown.map((line) => line.key)).toEqual(classify.lists.map((l) => l.key))
    expect(detail.breakdown.reduce((total, line) => total + line.itemCount, 0)).toBe(
      classify.items.length,
    )
    expect(detail.breakdown.reduce((total, line) => total + line.mastered, 0)).toBe(1)

    const groups = buildQuizDetail(catalog, choice, []).breakdown.map((line) => line.key)
    expect(groups).toEqual([...new Set(choice.items.map((entry) => entry.group))])
  })
})

describe('isPossibleAnswer e buildQuizCorrection (§5.2)', () => {
  it('aceita só uma lista do quiz ou uma opção do item', () => {
    const item = classify.items[0]
    expect(isPossibleAnswer(classify, item, 'P')).toBe(true)
    expect(isPossibleAnswer(classify, item, 'Z')).toBe(false)
    const option = choice.items[0]
    expect(isPossibleAnswer(choice, option, option.options[0])).toBe(true)
    expect(isPossibleAnswer(choice, option, 'outra')).toBe(false)
  })

  it('classificar: a lista certa, a dica e os gêmeos', () => {
    const item = classify.items.find((entry) => entry.twinIds.length > 0)
    if (!item) throw new Error('a amostra tem gêmeos')
    const wrong = classify.lists.find((list) => list.key !== item.answer)?.key ?? ''
    const history = [
      answer(classify.id, item.id, item.answer, true, '2026-12-10T12:00:00.000Z'),
      answer(classify.id, item.id, wrong, false, '2026-12-11T12:00:00.000Z'),
    ]
    const correction = quizCorrectionSchema.parse(
      buildQuizCorrection({ quiz: classify, item, given: wrong, answers: history }),
    )
    expect(correction).toMatchObject({
      correct: false,
      given: wrong,
      answer: item.answer,
      article: item.article,
      hint: item.hint,
      history: { attempts: 2, correctCount: 1 },
    })
    expect(correction.twins).toHaveLength(item.twinIds.length)
    expect(correction.twins[0].answer).toBe(
      (findQuizItem(classify, item.twinIds[0]) as { answer: string }).answer,
    )
  })

  it('escolher: o trecho, a doutrina e o porquê das outras', () => {
    const item = choice.items[0]
    const correction = buildQuizCorrection({
      quiz: choice,
      item,
      given: item.answer,
      answers: [answer(choice.id, item.id, item.answer, true, '2026-12-10T12:00:00.000Z')],
    })
    expect(correction.correct).toBe(true)
    expect(correction.twins).toEqual([])
    expect(correction.wrongOptions).toEqual(item.wrongOptions)
    expect(correction.doctrine).toBe(item.doctrine ?? null)
    expect(correction.history).toEqual({ attempts: 1, correctCount: 1 })
  })
})
