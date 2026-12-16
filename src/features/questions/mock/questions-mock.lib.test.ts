import { beforeAll, describe, expect, it } from 'vitest'

import { buildQuestionStatistics, parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'
import type { QuestionComment, QuestionReport } from '#/shared/types/community.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { Question, StudyCatalog } from '#/shared/types/study-catalog.types'

import { questionFilterOptionsSchema, questionToSolveSchema } from '../schemas/questions.schema'
import {
  buildFilterOptions,
  buildHistory,
  buildStatistics,
  filterQuestions,
  groupAnswersByQuestion,
  lastAnswerStatus,
  listQuestionComments,
  matchesStatus,
  myReportFor,
  readQuestionFilters,
  sliceCourseId,
  summarizePreviousAnswers,
  toQuestionToSolve,
} from './questions-mock.lib'

let catalog: StudyCatalog
let angra: string
let free: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  angra = catalog.courses[0].id
  free = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
})

let sequence = 0

/** Uma resposta a uma questão, num instante. */
function answer(question: Question, at: string, correct: boolean): QuestionAnswer {
  sequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    questionId: question.id,
    choiceIndex: correct ? question.correctIndex : (question.correctIndex + 1) % 4,
    correct,
    answeredAt: at,
    origin: 'questions',
    notebookId: null,
  }
}

/** Uma denúncia do aluno. */
function report(question: Question, patch: Partial<QuestionReport>): QuestionReport {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    questionId: question.id,
    questionVersion: question.version,
    type: 'wrong_answer',
    text: '',
    createdAt: '2026-12-10T10:00:00.000Z',
    status: 'open',
    teamReply: null,
    resolvedAt: null,
    ...patch,
  }
}

describe('groupAnswersByQuestion', () => {
  it('agrupa em ordem cronológica e corta no instante, incluído (regras de Questões, §3.3)', () => {
    const [question] = catalog.questions
    const late = answer(question, '2026-12-12T10:00:00.000Z', true)
    const early = answer(question, '2026-12-10T10:00:00.000Z', false)
    const after = answer(question, '2026-12-13T10:00:00.000Z', false)

    const grouped = groupAnswersByQuestion([late, after, early], '2026-12-12T10:00:00.000Z')

    expect(grouped.get(question.id)).toEqual([early, late])
    expect(groupAnswersByQuestion([late, after, early]).get(question.id)).toHaveLength(3)
  })
})

describe('lastAnswerStatus / matchesStatus', () => {
  it('sai da última resposta (§3.3)', () => {
    const [question] = catalog.questions
    const wrongThenRight = [
      answer(question, '2026-12-10T10:00:00.000Z', false),
      answer(question, '2026-12-11T10:00:00.000Z', true),
    ]

    expect(lastAnswerStatus(undefined)).toBe('unanswered')
    expect(lastAnswerStatus([])).toBe('unanswered')
    expect(lastAnswerStatus(wrongThenRight)).toBe('correct')
    expect(matchesStatus(['answered'], wrongThenRight)).toBe(true)
    expect(matchesStatus(['wrong'], wrongThenRight)).toBe(false)
    expect(matchesStatus(['unanswered'], undefined)).toBe(true)
    expect(matchesStatus(['answered'], undefined)).toBe(false)
    // Basta uma das situações pedidas (§3.9).
    expect(matchesStatus(['wrong', 'correct'], wrongThenRight)).toBe(true)
    expect(matchesStatus(['wrong', 'unanswered'], wrongThenRight)).toBe(false)
    expect(matchesStatus([], wrongThenRight)).toBe(false)
  })
})

describe('filterQuestions', () => {
  it('traz só as questões do curso, na ordem do código (§2)', () => {
    const found = filterQuestions({ catalog, courseId: angra, filters: {}, answers: new Map() })

    expect(found.length).toBeGreaterThan(0)
    expect(found.every((question) => question.courseIds.includes(angra))).toBe(true)
    expect(found.map((question) => question.code)).toEqual(
      [...found.map((question) => question.code)].sort((a, b) => a - b),
    )
  })

  it('sem curso, traz todas as questões que estão em algum curso (§2.3, D57)', () => {
    const found = filterQuestions({ catalog, courseId: null, filters: {}, answers: new Map() })
    const inSomeCourse = catalog.questions.filter((question) => question.courseIds.length > 0)

    expect(found).toHaveLength(inSomeCourse.length)
    expect(found.some((question) => !question.courseIds.includes(angra))).toBe(true)
  })

  it('recorta por cada filtro (§3.1)', () => {
    const all = filterQuestions({ catalog, courseId: angra, filters: {}, answers: new Map() })
    const sample = all.find((question) => question.board !== null) ?? all[0]
    // §3.15: com curso, a disciplina é a seção do edital que cobra o assunto.
    const disciplineId = catalog.courses[0].syllabus.find((section) =>
      section.topics.some((topic) => topic.topicId === sample.topicIds[0]),
    )?.id

    const found = filterQuestions({
      catalog,
      courseId: angra,
      filters: {
        disciplineIds: disciplineId ? [disciplineId] : undefined,
        topicIds: [sample.topicIds[0]],
        subtopicIds: [sample.subtopicIds[0]],
        origins: [sample.origin],
        boards: sample.board ? [sample.board] : undefined,
        years: sample.year ? [String(sample.year)] : undefined,
        difficulties: [sample.difficulty],
        formats: [sample.format],
      },
      answers: new Map(),
    })

    expect(found).toContain(sample)
    expect(
      found.every(
        (question) =>
          question.topicIds.includes(sample.topicIds[0]) &&
          question.difficulty === sample.difficulty &&
          question.format === sample.format,
      ),
    ).toBe(true)
  })

  it('recorta pela situação com as respostas dadas (§3.3)', () => {
    const [first, second] = filterQuestions({
      catalog,
      courseId: angra,
      filters: {},
      answers: new Map(),
    })
    const answers = groupAnswersByQuestion([answer(first, '2026-12-10T10:00:00.000Z', false)])

    const wrong = filterQuestions({
      catalog,
      courseId: angra,
      filters: { statuses: ['wrong'] },
      answers,
    })
    const unanswered = filterQuestions({
      catalog,
      courseId: angra,
      filters: { statuses: ['unanswered'] },
      answers,
    })

    expect(wrong).toEqual([first])
    expect(unanswered).toContain(second)
    expect(unanswered).not.toContain(first)
  })

  it('a questão em dois assuntos aparece filtrando por qualquer um deles (cursos e recorte, §4.4)', () => {
    const multi = catalog.questions.find((question) => question.code === 100032) as Question
    const [main, second] = multi.topicIds
    const [mainSub, secondSub] = multi.subtopicIds
    const byTopic = (topicId: string, subtopicId?: string) =>
      filterQuestions({
        catalog,
        courseId: angra,
        filters: { topicIds: [topicId], subtopicIds: subtopicId ? [subtopicId] : undefined },
        answers: new Map(),
      })

    expect(byTopic(main)).toContain(multi)
    expect(byTopic(second)).toContain(multi)
    expect(byTopic(main, mainSub)).toContain(multi)
    expect(byTopic(second, secondSub)).toContain(multi)
  })

  it('filtro sem questão devolve lista vazia', () => {
    expect(
      filterQuestions({
        catalog,
        courseId: angra,
        filters: { years: ['1900'] },
        answers: new Map(),
      }),
    ).toEqual([])
  })
})

describe('filterQuestions com vários valores (§3.9)', () => {
  /** As questões de Angra com os filtros. */
  const run = (filters: Parameters<typeof filterQuestions>[0]['filters']) =>
    filterQuestions({ catalog, courseId: angra, filters, answers: new Map() })
  // §3.15: com curso, as disciplinas são as seções do edital de Angra.
  const disciplineNamed = (name: string) =>
    catalog.courses[0].syllabus.find((section) => section.name === name)?.id ?? ''
  const topicsOfDiscipline = (id: string) =>
    new Set(
      catalog.courses[0].syllabus
        .find((section) => section.id === id)
        ?.topics.map((topic) => topic.topicId) ?? [],
    )

  it('dentro do filtro vale qualquer valor (OU): duas disciplinas trazem as duas', () => {
    const constitutional = disciplineNamed('Direito Constitucional')
    const administrative = disciplineNamed('Direito Administrativo')
    const both = run({ disciplineIds: [constitutional, administrative] })

    expect(both).toHaveLength(
      run({ disciplineIds: [constitutional] }).length +
        run({ disciplineIds: [administrative] }).length,
    )
    const ofConstitutional = topicsOfDiscipline(constitutional)
    expect(both.some((question) => ofConstitutional.has(question.topicIds[0]))).toBe(true)
    expect(both.some((question) => !ofConstitutional.has(question.topicIds[0]))).toBe(true)
  })

  it('entre filtros valem todos (E): disciplinas e dificuldade', () => {
    const constitutional = disciplineNamed('Direito Constitucional')
    const administrative = disciplineNamed('Direito Administrativo')
    const hard = run({ disciplineIds: [constitutional, administrative], difficulties: ['hard'] })

    expect(hard.length).toBeGreaterThan(0)
    expect(hard.every((question) => question.difficulty === 'hard')).toBe(true)
    expect(hard.length).toBeLessThan(
      run({ disciplineIds: [constitutional, administrative] }).length,
    )
  })

  it('escolher um assunto traz só ele, mesmo com as duas disciplinas', () => {
    const constitutional = disciplineNamed('Direito Constitucional')
    const administrative = disciplineNamed('Direito Administrativo')
    const [topic] = topicsOfDiscipline(constitutional)
    const found = run({ disciplineIds: [constitutional, administrative], topicIds: [topic] })

    expect(found.length).toBeGreaterThan(0)
    expect(found.every((question) => question.topicIds.includes(topic))).toBe(true)
  })

  it('a questão em dois assuntos entra uma vez, com qualquer um dos dois escolhido', () => {
    const multi = catalog.questions.find((question) => question.code === 100032) as Question
    const found = run({ topicIds: multi.topicIds })

    expect(found.filter((question) => question.id === multi.id)).toHaveLength(1)
  })

  it('várias situações, origens e anos', () => {
    const all = run({})
    const answers = groupAnswersByQuestion([
      answer(all[0], '2026-12-10T10:00:00.000Z', false),
      answer(all[1], '2026-12-10T10:00:00.000Z', true),
    ])
    const statuses = filterQuestions({
      catalog,
      courseId: angra,
      filters: { statuses: ['wrong', 'correct'] },
      answers,
    })
    const years = [...new Set(all.flatMap((question) => (question.year ? [question.year] : [])))]

    expect(statuses).toEqual([all[0], all[1]])
    expect(run({ origins: ['past_exam', 'original'] })).toHaveLength(all.length)
    expect(run({ years: years.slice(0, 2).map(String) })).toHaveLength(
      all.filter((question) => years.slice(0, 2).includes(question.year ?? 0)).length,
    )
  })
})

describe('readQuestionFilters (§3.11)', () => {
  it('lê cada filtro com o nome repetido, só os do contrato, sem os vazios', () => {
    const query = new URLSearchParams(
      'courseId=x&topicIds=t1&topicIds=t2&boards=&statuses=wrong&statuses=unanswered&topicId=velho&limit=20',
    )

    expect(readQuestionFilters(query)).toEqual({
      topicIds: ['t1', 't2'],
      statuses: ['wrong', 'unanswered'],
    })
  })

  it('recusa um valor que o filtro não aceita', () => {
    expect(readQuestionFilters(new URLSearchParams('statuses=wrong&statuses=nada'))).toBeNull()
    expect(readQuestionFilters(new URLSearchParams('years=99'))).toBeNull()
    expect(readQuestionFilters(new URLSearchParams('origins=prova'))).toBeNull()
  })
})

describe('summarizePreviousAnswers', () => {
  it('conta as respostas e lê a última (§4.2)', () => {
    const [question] = catalog.questions
    const answers = [
      answer(question, '2026-12-10T10:00:00.000Z', true),
      answer(question, '2026-12-11T10:00:00.000Z', false),
    ]

    expect(summarizePreviousAnswers(answers)).toEqual({
      count: 2,
      correctCount: 1,
      lastCorrect: false,
      lastAnsweredAt: '2026-12-11T10:00:00.000Z',
    })
    expect(summarizePreviousAnswers(undefined)).toBeNull()
    expect(summarizePreviousAnswers([])).toBeNull()
  })
})

describe('myReportFor', () => {
  it('mostra a aberta antes da mais recente e diz se a questão mudou (§9.2 e §9.3)', () => {
    const [question, other] = catalog.questions
    const edited = { ...question, version: question.version + 1 }
    const reports = [
      report(question, { id: '22222222-2222-4222-8222-222222222222', status: 'open' }),
      report(question, {
        status: 'resolved',
        createdAt: '2026-12-12T10:00:00.000Z',
        teamReply: 'Corrigida.',
      }),
      report(other, { id: '33333333-3333-4333-8333-333333333333' }),
    ]

    expect(myReportFor(edited, reports)).toMatchObject({
      id: '22222222-2222-4222-8222-222222222222',
      status: 'open',
      changedSince: true,
    })
    expect(myReportFor(question, reports.slice(1))).toMatchObject({
      status: 'resolved',
      teamReply: 'Corrigida.',
      changedSince: false,
    })
    expect(myReportFor(question, [])).toBeNull()
  })
})

describe('com curso, o filtro "Disciplina" segue o edital (§3.15; cursos e recorte, §5.18)', () => {
  const saoGoncalo = () => {
    const course = catalog.courses.find((item) => item.shortName === 'GM São Gonçalo')
    if (!course) throw new Error('a amostra precisa de São Gonçalo')
    return course
  }
  const tortura = () => catalog.topics.find((topic) => topic.name.startsWith('Lei 9.455'))?.id ?? ''

  it('em São Gonçalo, as opções são as seções do edital, na ordem dele, sem Direitos Humanos', () => {
    const course = saoGoncalo()
    const options = buildFilterOptions({ catalog, courseId: course.id })
    const sections = course.syllabus.map((section) => section.id)

    expect(questionFilterOptionsSchema.parse(options)).toEqual(options)
    expect(options.disciplines.map((item) => item.name)).not.toContain('Direitos Humanos')
    const positions = options.disciplines.map((item) => sections.indexOf(item.id))
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    // A Tortura é oferecida dentro de Legislação Extravagante.
    const extravagante = options.disciplines.find((item) => item.name === 'Legislação Extravagante')
    expect(options.topics.find((topic) => topic.id === tortura())?.disciplineId).toBe(
      extravagante?.id,
    )
    // Os assuntos seguem a ordem do edital: por disciplina e, nela, pela seção.
    const rank = (id: string) => {
      const index = course.syllabus.findIndex((section) =>
        section.topics.some((topic) => topic.topicId === id),
      )
      const position = course.syllabus[index].topics.findIndex((topic) => topic.topicId === id)
      return index * 100 + position
    }
    const ranks = options.topics.map((topic) => rank(topic.id))
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
  })

  it('escolher a disciplina do edital traz as questões dos assuntos da seção', () => {
    const course = saoGoncalo()
    const section = course.syllabus.find((item) => item.name === 'Legislação Extravagante')
    if (!section) throw new Error('a amostra precisa da seção de Legislação Extravagante')
    const covered = new Set(section.topics.map((topic) => topic.topicId))
    const found = filterQuestions({
      catalog,
      courseId: course.id,
      filters: { disciplineIds: [section.id] },
      answers: new Map(),
    })

    expect(found.some((question) => question.topicIds.includes(tortura()))).toBe(true)
    expect(found.every((question) => question.topicIds.some((id) => covered.has(id)))).toBe(true)
    // O id da disciplina do sistema não é do recorte: não casa com nada, sem falhar.
    const system = catalog.disciplines.find((item) => item.name === 'Direitos Humanos')?.id ?? ''
    expect(
      filterQuestions({
        catalog,
        courseId: course.id,
        filters: { disciplineIds: [system] },
        answers: new Map(),
      }),
    ).toEqual([])
  })

  it('a trilha diz a disciplina do edital do curso; sem curso, a do sistema (§4.17)', () => {
    const course = saoGoncalo()
    const question = catalog.questions.find(
      (item) => item.topicIds[0] === tortura() && item.courseIds.includes(course.id),
    )
    if (!question) throw new Error('a amostra precisa de uma questão da Tortura em São Gonçalo')
    const trail = (courseId: string | null) =>
      toQuestionToSolve({ catalog, courseId, question, answers: undefined, reports: [] }).discipline
        .name

    expect(trail(course.id)).toBe('Legislação Extravagante')
    expect(trail(angra)).toBe('Direitos Humanos')
    expect(trail(null)).toBe('Direitos Humanos')
  })
})

describe('"Meu curso" ou "Todas as questões" (§2.4, §3.16 e §4.18; D69)', () => {
  const saoGoncalo = () => {
    const course = catalog.courses.find((item) => item.shortName === 'GM São Gonçalo')
    if (!course) throw new Error('a amostra precisa de São Gonçalo')
    return course
  }
  const systemId = (name: string) =>
    catalog.disciplines.find((item) => item.name === name)?.id ?? ''
  const disciplineOfTopic = (topicId: string) =>
    catalog.topics.find((topic) => topic.id === topicId)?.disciplineId
  /** Uma questão de Direitos Humanos que São Gonçalo não tem. */
  const humanRightsOutside = (courseId: string) => {
    const found = catalog.questions.find(
      (question) =>
        disciplineOfTopic(question.topicIds[0]) === systemId('Direitos Humanos') &&
        !question.courseIds.includes(courseId),
    )
    if (!found) throw new Error('a amostra precisa de uma questão de Direitos Humanos fora de SG')
    return found
  }

  it('o recorte é o do curso em "Meu curso" e o catálogo inteiro em "Todas"', () => {
    expect(sliceCourseId(angra)).toBe(angra)
    expect(sliceCourseId(angra, 'course')).toBe(angra)
    expect(sliceCourseId(angra, 'all')).toBeNull()
    expect(sliceCourseId(null, 'course')).toBeNull()
  })

  it('em "Todas", com curso, a lista é o catálogo inteiro, com Direitos Humanos em São Gonçalo', () => {
    const course = saoGoncalo()
    const mine = filterQuestions({ catalog, courseId: course.id, filters: {}, answers: new Map() })
    const all = filterQuestions({
      catalog,
      courseId: course.id,
      scope: 'all',
      filters: {},
      answers: new Map(),
    })
    const catalogOnly = filterQuestions({
      catalog,
      courseId: null,
      filters: {},
      answers: new Map(),
    })

    expect(all).toEqual(catalogOnly)
    expect(all.length).toBeGreaterThan(mine.length)
    const outside = humanRightsOutside(course.id)
    expect(mine.map((question) => question.id)).not.toContain(outside.id)
    expect(all.map((question) => question.id)).toContain(outside.id)
    // O filtro de disciplina usa a do sistema, como sem curso.
    const filtered = filterQuestions({
      catalog,
      courseId: course.id,
      scope: 'all',
      filters: { disciplineIds: [systemId('Direitos Humanos')] },
      answers: new Map(),
    })
    expect(filtered.map((question) => question.id)).toContain(outside.id)
  })

  it('em "Todas", as opções são as do catálogo inteiro, com as disciplinas do sistema', () => {
    const course = saoGoncalo()
    const all = buildFilterOptions({ catalog, courseId: course.id, scope: 'all' })
    const catalogOnly = buildFilterOptions({ catalog, courseId: null })

    expect(questionFilterOptionsSchema.parse(all)).toEqual(all)
    expect(all).toEqual({ ...catalogOnly, courseId: course.id, scope: 'all' })
    expect(all.disciplines.map((item) => item.name)).toContain('Direitos Humanos')
    expect(catalogOnly).toMatchObject({ courseId: null, scope: 'all' })
    expect(buildFilterOptions({ catalog, courseId: course.id })).toMatchObject({
      courseId: course.id,
      scope: 'course',
    })
  })

  it('a trilha em "Todas" diz o edital quando ele cobre o assunto, e o sistema quando não (§4.18)', () => {
    const course = saoGoncalo()
    const outside = humanRightsOutside(course.id)
    const tortura = catalog.topics.find((topic) => topic.name.startsWith('Lei 9.455'))?.id
    const inSyllabus = catalog.questions.find((question) => question.topicIds[0] === tortura)
    if (!inSyllabus) throw new Error('a amostra precisa de uma questão da Tortura')
    const trail = (question: Question) =>
      toQuestionToSolve({ catalog, courseId: course.id, question, answers: undefined, reports: [] })
        .discipline.name

    expect(trail(outside)).toBe('Direitos Humanos')
    expect(trail(inSyllabus)).toBe('Legislação Extravagante')
  })
})

describe('toQuestionToSolve', () => {
  it('monta a questão sem o gabarito, dentro do contrato (ADR 0002, adendo de Questões)', () => {
    const [question] = catalog.questions

    const solved = toQuestionToSolve({ catalog, question, answers: undefined, reports: [] })

    expect(questionToSolveSchema.parse(solved)).toEqual(solved)
    expect(solved).not.toHaveProperty('correctIndex')
    expect(solved).not.toHaveProperty('comment')
    expect(solved.previousAnswers).toBeNull()
    expect(solved.discipline.name.length).toBeGreaterThan(0)
    expect(solved.otherTopics).toEqual([])
  })

  it('mostra a trilha do principal e os outros assuntos (regras de Questões, §4.14)', () => {
    const question = catalog.questions.find((item) => item.code === 100032) as Question
    const name = (id: string) => catalog.topics.find((topic) => topic.id === id)?.name

    const solved = toQuestionToSolve({ catalog, question, answers: undefined, reports: [] })

    expect(solved.topic).toEqual({ id: question.topicIds[0], name: name(question.topicIds[0]) })
    expect(solved.subtopic?.id).toBe(question.subtopicIds[0])
    expect(solved.otherTopics).toEqual([
      {
        discipline: solved.discipline,
        topic: { id: question.topicIds[1], name: name(question.topicIds[1]) },
        subtopic: { id: question.subtopicIds[1], name: name(question.subtopicIds[1]) },
      },
    ])
  })

  it('recusa questão fora da classificação', () => {
    const [question] = catalog.questions
    const orphan = { ...question, topicIds: ['00000000-0000-4000-8000-000000000000'] }

    expect(() =>
      toQuestionToSolve({ catalog, question: orphan, answers: [], reports: [] }),
    ).toThrow()
  })
})

describe('buildFilterOptions sem curso (§2.3, D57)', () => {
  it('as opções e as contagens são as do catálogo inteiro', () => {
    const options = buildFilterOptions({ catalog, courseId: null })
    const inAngra = buildFilterOptions({ catalog, courseId: angra })
    const sum = (list: { count: number }[]) => list.reduce((total, item) => total + item.count, 0)

    expect(questionFilterOptionsSchema.parse(options)).toEqual(options)
    expect(options.courseId).toBeNull()
    expect(options.total).toBe(catalog.questions.filter((q) => q.courseIds.length > 0).length)
    expect(sum(options.disciplines)).toBe(options.total)
    expect(options.disciplines.length).toBeGreaterThan(inAngra.disciplines.length)
  })
})

describe('buildFilterOptions', () => {
  it('lista as opções do curso com as contagens, dentro do contrato (§3.1)', () => {
    const options = buildFilterOptions({ catalog, courseId: angra })
    const sum = (list: { count: number }[]) => list.reduce((total, item) => total + item.count, 0)

    expect(questionFilterOptionsSchema.parse(options)).toEqual(options)
    // A questão em dois assuntos conta nos dois, e uma vez só na disciplina (§4.4).
    const extraTopics = catalog.questions
      .filter((question) => question.courseIds.includes(angra))
      .reduce((total, question) => total + question.topicIds.length - 1, 0)
    expect(extraTopics).toBeGreaterThan(0)
    expect(sum(options.topics)).toBe(options.total + extraTopics)
    expect(sum(options.disciplines)).toBe(options.total)
    expect(sum(options.difficulties)).toBe(options.total)
    expect(sum(options.origins)).toBe(options.total)
    expect(options.years.map((year) => year.id)).toEqual(
      [...options.years.map((year) => year.id)].sort().reverse(),
    )
    expect(
      options.subtopics.every((subtopic) =>
        options.topics.some((topic) => topic.id === subtopic.topicId),
      ),
    ).toBe(true)
    // Sem resposta, todas não respondidas (§3.14).
    expect(options.statuses).toEqual([
      { id: 'unanswered', count: options.total },
      { id: 'answered', count: 0 },
      { id: 'correct', count: 0 },
      { id: 'wrong', count: 0 },
    ])
  })

  it('cada opção conta com os outros filtros, ignorando o dela (§3.14)', () => {
    const full = buildFilterOptions({ catalog, courseId: angra })
    const [first, second] = full.disciplines
    const filters = { disciplineIds: [first.id], difficulties: ['hard' as const] }
    const options = buildFilterOptions({ catalog, courseId: angra, filters })
    const count = (extra: Parameters<typeof filterQuestions>[0]['filters']) =>
      filterQuestions({ catalog, courseId: angra, filters: extra, answers: new Map() }).length

    expect(options.disciplines.find((item) => item.id === second.id)?.count).toBe(
      count({ disciplineIds: [second.id], difficulties: ['hard'] }),
    )
    expect(options.difficulties.find((item) => item.id === 'easy')?.count).toBe(
      count({ disciplineIds: [first.id], difficulties: ['easy'] }),
    )
    for (const year of options.years) {
      expect(year.count).toBe(count({ ...filters, years: [year.id] }))
    }
    // A lista de opções é a do curso, com zeros.
    expect(options.topics.map((topic) => topic.id)).toEqual(full.topics.map((topic) => topic.id))
    expect(options.topics.some((topic) => topic.count === 0)).toBe(true)
  })

  it('a questão em dois assuntos conta uma vez em cada um com o filtro de assunto (§3.14)', () => {
    const double = catalog.questions.find(
      (question) => question.courseIds.includes(angra) && question.topicIds.length > 1,
    )!
    const [main, other] = double.topicIds
    const options = buildFilterOptions({
      catalog,
      courseId: angra,
      filters: { topicIds: [main] },
    })
    const without = buildFilterOptions({ catalog, courseId: angra })

    // O filtro de assunto não muda a contagem dos assuntos.
    expect(options.topics.find((topic) => topic.id === other)?.count).toBe(
      without.topics.find((topic) => topic.id === other)?.count,
    )
    // E a disciplina conta a questão uma vez.
    const total = filterQuestions({
      catalog,
      courseId: angra,
      filters: { topicIds: [main] },
      answers: new Map(),
    }).length
    expect(options.disciplines.reduce((sum, item) => sum + item.count, 0)).toBe(total)
  })

  it('conta a situação pelas respostas do instante (§3.3 e §3.14)', () => {
    const [first, second] = catalog.questions.filter((question) =>
      question.courseIds.includes(angra),
    )
    const answers = groupAnswersByQuestion([
      answer(first, '2026-12-10T10:00:00.000Z', true),
      answer(second, '2026-12-10T10:00:00.000Z', false),
    ])
    const options = buildFilterOptions({ catalog, courseId: angra, answers })
    const status = (id: string) => options.statuses.find((item) => item.id === id)?.count

    expect(status('answered')).toBe(2)
    expect(status('correct')).toBe(1)
    expect(status('wrong')).toBe(1)
    expect(status('unanswered')).toBe(options.total - 2)
  })

  it('o curso livre não tem as disciplinas de Direito', () => {
    const options = buildFilterOptions({ catalog, courseId: free })

    expect(options.total).toBeGreaterThan(0)
    expect(options.disciplines.length).toBeLessThan(
      buildFilterOptions({ catalog, courseId: angra }).disciplines.length,
    )
  })
})

describe('buildStatistics', () => {
  it('soma as respostas do aluno à estatística da turma (§7)', () => {
    const [question] = catalog.questions
    const crowd = buildQuestionStatistics(question)
    const mine = [answer(question, '2026-12-10T10:00:00.000Z', true)]

    const stats = buildStatistics(question, mine)

    expect(stats.totalAnswers).toBe(crowd.totalAnswers + 1)
    expect(stats.choiceCounts[question.correctIndex]).toBe(
      crowd.choiceCounts[question.correctIndex] + 1,
    )
    expect(stats.choiceCounts.reduce((total, count) => total + count, 0)).toBe(stats.totalAnswers)
  })

  it('ignora resposta com alternativa que não existe', () => {
    const [question] = catalog.questions
    const broken = { ...answer(question, '2026-12-10T10:00:00.000Z', true), choiceIndex: 9 }

    expect(buildStatistics(question, [broken]).totalAnswers).toBe(
      buildQuestionStatistics(question).totalAnswers,
    )
  })
})

describe('buildHistory', () => {
  it('ordena da resposta mais recente à mais antiga (§8)', () => {
    const [question] = catalog.questions
    const old = answer(question, '2026-12-10T10:00:00.000Z', true)
    const recent = answer(question, '2026-12-11T10:00:00.000Z', false)

    expect(buildHistory([old, recent])).toEqual([recent, old])
    expect(buildHistory([])).toEqual([])
  })
})

describe('listQuestionComments', () => {
  const ME = '44444444-4444-4444-8444-444444444444'

  /** Um comentário numa questão. */
  function comment(id: string, questionId: string, patch: Partial<QuestionComment> = {}) {
    return {
      id,
      questionId,
      authorId: '55555555-5555-4555-8555-555555555555',
      authorName: 'Ana',
      text: 'Boa.',
      createdAt: '2026-12-10T10:00:00.000Z',
      likes: 3,
      status: 'visible' as const,
      ...patch,
    }
  }

  it('mostra os visíveis da questão, dos mais recentes, com a curtida e a denúncia do aluno (§6)', () => {
    const [question, other] = catalog.questions
    const crowd = [
      comment('66666666-6666-4666-8666-666666666666', question.id),
      comment('77777777-7777-4777-8777-777777777777', question.id, { status: 'hidden' }),
      comment('88888888-8888-4888-8888-888888888888', other.id),
    ]
    const mine = comment('99999999-9999-4999-8999-999999999999', question.id, {
      authorId: ME,
      createdAt: '2026-12-12T10:00:00.000Z',
      likes: 0,
    })

    const views = listQuestionComments(question.id, crowd, {
      authorId: ME,
      community: {
        comments: [mine],
        commentLikes: [{ commentId: crowd[0].id, likedAt: '2026-12-12T11:00:00.000Z' }],
        commentReports: [{ commentId: crowd[0].id, reportedAt: '2026-12-12T11:00:00.000Z' }],
        questionReports: [],
      },
    })

    expect(views.map((view) => view.id)).toEqual([mine.id, crowd[0].id])
    expect(views[0]).toMatchObject({ mine: true, likedByMe: false, likes: 0 })
    expect(views[1]).toMatchObject({ mine: false, likedByMe: true, likes: 4, reportedByMe: true })
  })
})
