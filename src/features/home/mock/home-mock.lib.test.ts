import { beforeAll, describe, expect, it } from 'vitest'

import {
  buildDemoMockExams,
  buildDemoStudentHistory,
  parseStudyCatalog,
  readRawSeed,
} from '#/shared/mocks/demo-world'
import { homeSummarySchema } from '../schemas/home.schema'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { MockExam, StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  DAILY_GOAL_TARGET,
  buildErrorNotebook,
  buildHomeCourse,
  buildHomeSummary,
  buildRhythm,
  computeStreak,
  countAnsweredOn,
  findContinueStudying,
  findNextMockExam,
  rankStudent,
} from './home-mock.lib'

/** Quinta, 17/12/2026, 12h de Brasília. A semana começa na segunda, 14/12. */
const NOW = new Date('2026-12-17T15:00:00Z')

let catalog: StudyCatalog
let mockExams: MockExam[]
let angra: string

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  mockExams = buildDemoMockExams(catalog)
  angra = catalog.courses[0].id
})

let sequence = 0
function answer(at: string, overrides: Partial<QuestionAnswer> = {}): QuestionAnswer {
  sequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    questionId: catalog.questions[0].id,
    choiceIndex: 0,
    correct: true,
    answeredAt: at,
    origin: 'questions',
    notebookId: null,
    ...overrides,
  }
}

describe('countAnsweredOn', () => {
  it('conta pelo dia de Brasília, e não pelo UTC (regras do Início, §3.1)', () => {
    // 02h30 UTC do dia 17 ainda é 16/12 em Brasília.
    const answers = [answer('2026-12-17T02:30:00Z'), answer('2026-12-17T12:00:00Z')]
    expect(countAnsweredOn(answers, '2026-12-17')).toBe(1)
    expect(countAnsweredOn(answers, '2026-12-16')).toBe(1)
  })
})

describe('computeStreak', () => {
  it('conta os dias seguidos até hoje (§3.2)', () => {
    const answers = ['15', '16', '17'].map((day) => answer(`2026-12-${day}T22:00:00Z`))
    expect(computeStreak(answers, '2026-12-17')).toEqual({ days: 3, studiedToday: true })
  })

  it('sem resposta hoje, conta até ontem e avisa', () => {
    const answers = ['15', '16'].map((day) => answer(`2026-12-${day}T22:00:00Z`))
    expect(computeStreak(answers, '2026-12-17')).toEqual({ days: 2, studiedToday: false })
  })

  it('zera com um dia sem resposta', () => {
    const answers = [answer('2026-12-14T22:00:00Z')]
    expect(computeStreak(answers, '2026-12-17')).toEqual({ days: 0, studiedToday: false })
  })
})

describe('buildRhythm', () => {
  it('traz a semana de segunda a domingo de Brasília, com respostas e acertos por dia (§3.5)', () => {
    const answers = [
      answer('2026-12-14T12:00:00Z'),
      answer('2026-12-14T13:00:00Z', { correct: false }),
      answer('2026-12-17T12:00:00Z'),
      answer('2026-12-17T14:00:00Z', { correct: false }),
      answer('2026-12-17T14:30:00Z'),
    ]

    const rhythm = buildRhythm(answers, NOW)

    expect(rhythm.week.map((day) => day.date)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ])
    expect(rhythm.week[0]).toEqual({ date: '2026-12-14', answered: 2, correct: 1 })
    expect(rhythm.week[3]).toEqual({ date: '2026-12-17', answered: 3, correct: 2 })
    expect(rhythm.correctToday).toBe(2)
    // Os dias que ainda não chegaram vêm zerados (a tela os mostra vazios).
    expect(rhythm.week.slice(4).every((day) => day.answered === 0)).toBe(true)
  })

  it('deixa a semana passada de fora e conta pelo dia de Brasília, e não pelo UTC', () => {
    const answers = [
      // Domingo, 13/12, 23h50 de Brasília (02h50 UTC do dia 14): semana passada.
      answer('2026-12-14T02:50:00Z'),
      // Segunda, 14/12, 0h10 de Brasília: esta semana.
      answer('2026-12-14T03:10:00Z'),
    ]

    const rhythm = buildRhythm(answers, NOW)

    expect(rhythm.week[0].answered).toBe(1)
    expect(rhythm.week.reduce((sum, day) => sum + day.answered, 0)).toBe(1)
  })

  it('recomeça vazia na virada da semana, segunda 0h de Brasília', () => {
    const answers = [answer('2026-12-20T20:00:00Z'), answer('2026-12-21T02:59:00Z')]
    // Domingo, 20/12, 23h59 de Brasília: ainda a semana de 14/12.
    const sunday = buildRhythm(answers, new Date('2026-12-21T02:59:30Z'))
    // Segunda, 21/12, 0h de Brasília: a semana nova, sem resposta.
    const monday = buildRhythm(answers, new Date('2026-12-21T03:00:00Z'))

    expect(sunday.week[6]).toEqual({ date: '2026-12-20', answered: 2, correct: 2 })
    expect(sunday.correctToday).toBe(2)
    expect(monday.week[0].date).toBe('2026-12-21')
    expect(monday.week.every((day) => day.answered === 0)).toBe(true)
    expect(monday.correctToday).toBe(0)
  })
})

describe('buildHomeCourse', () => {
  it('conta as disciplinas pelas seções do edital e os assuntos que ele cobre (§2.12)', () => {
    const course = catalog.courses[0]
    const topicIds = new Set(
      course.syllabus.flatMap((section) => section.topics.map((topic) => topic.topicId)),
    )
    const home = buildHomeCourse(course)

    expect(home.topicCount).toBe(topicIds.size)
    expect(home.disciplineCount).toBe(course.syllabus.length)
    expect(home).toMatchObject({
      board: 'IDIB',
      examDate: '2027-01-24',
      vacancies: { immediate: 200, reserve: 250 },
    })
  })

  it('a seção do edital sem assunto não conta como disciplina (§2.12)', () => {
    const course = catalog.courses[0]
    const empty = { ...course.syllabus[0], id: crypto.randomUUID(), topics: [] }
    const home = buildHomeCourse({ ...course, syllabus: [...course.syllabus, empty] })

    expect(home.disciplineCount).toBe(course.syllabus.length)
  })

  it('leva o curso livre sem dados de concurso (§2.5)', () => {
    const free = catalog.courses.find((course) => course.kind === 'free')
    if (!free) throw new Error('curso livre ausente')

    expect(buildHomeCourse(free)).toMatchObject({
      kind: 'free',
      board: null,
      vacancies: null,
      salaryCents: null,
      examDate: null,
    })
  })
})

describe('findContinueStudying', () => {
  it('usa a resposta mais recente do curso fora de simulado (§4)', () => {
    const inAngra = catalog.questions.filter((question) => question.courseIds.includes(angra))
    const [first, second] = inAngra
    const answers = [
      answer('2026-12-16T22:00:00Z', { questionId: first.id }),
      answer('2026-12-17T10:00:00Z', { questionId: second.id }),
      answer('2026-12-17T14:00:00Z', { questionId: first.id, origin: 'mock_exam' }),
    ]

    const found = findContinueStudying(catalog, answers, angra)

    expect(found?.topicId).toBe(second.topicIds[0])
    expect(found?.answeredAt).toBe('2026-12-17T10:00:00Z')
  })

  it('com curso, a disciplina é a do edital; sem curso, a do sistema (§2.12)', () => {
    const tortura = catalog.topics.find((topic) => topic.name.startsWith('Lei 9.455'))
    const saoGoncalo = catalog.courses.find((course) => course.shortName === 'GM São Gonçalo')
    const question = catalog.questions.find(
      (item) => item.topicIds[0] === tortura?.id && item.courseIds.includes(saoGoncalo?.id ?? ''),
    )
    if (!question || !saoGoncalo) throw new Error('a amostra precisa da Tortura em São Gonçalo')
    const answers = [answer('2026-12-17T10:00:00Z', { questionId: question.id })]

    expect(findContinueStudying(catalog, answers, saoGoncalo.id)?.disciplineName).toBe(
      'Legislação Extravagante',
    )
    expect(findContinueStudying(catalog, answers, null)?.disciplineName).toBe('Direitos Humanos')
  })

  it('sem curso, olha as respostas de todos os cursos (§4.2)', () => {
    const onlyOther = catalog.questions.find(
      (question) => !question.courseIds.includes(angra) && question.courseIds.length > 0,
    )
    if (!onlyOther) throw new Error('questão fora de Angra ausente')
    const answers = [answer('2026-12-17T10:00:00Z', { questionId: onlyOther.id })]

    expect(findContinueStudying(catalog, answers, angra)).toBeNull()
    expect(findContinueStudying(catalog, answers, null)?.topicId).toBe(onlyOther.topicIds[0])
  })

  it('sem curso, "Estudar" não aparece: hasLearn é falso (§2.11, D65)', () => {
    const withLearn = catalog.questions.find((question) =>
      catalog.summaries.some((item) => item.topicId === question.topicIds[0]),
    )
    if (!withLearn) throw new Error('questão com resumo ausente')
    const answers = [answer('2026-12-17T10:00:00Z', { questionId: withLearn.id })]

    expect(findContinueStudying(catalog, answers, null)?.hasLearn).toBe(false)
  })

  it('diz se o assunto tem resumo ou mapa para "Estudar" (§4.1)', () => {
    const learnTopics = new Set(
      [...catalog.summaries, ...catalog.mindMaps]
        .filter((item) => item.courseIds.includes(angra))
        .map((item) => item.topicId),
    )
    const withLearn = catalog.questions.find(
      (question) => question.courseIds.includes(angra) && learnTopics.has(question.topicIds[0]),
    )
    if (!withLearn) throw new Error('questão com resumo ausente')
    const answers = [answer('2026-12-17T10:00:00Z', { questionId: withLearn.id })]
    const withoutContent = { ...catalog, summaries: [], mindMaps: [] }

    expect(findContinueStudying(catalog, answers, angra)?.hasLearn).toBe(true)
    expect(findContinueStudying(withoutContent, answers, angra)?.hasLearn).toBe(false)
  })

  it('com a questão em vários assuntos, abre o principal (§4)', () => {
    const multi = catalog.questions.find((question) => question.code === 100032)

    const found = findContinueStudying(
      catalog,
      [answer('2026-12-17T10:00:00Z', { questionId: multi?.id })],
      angra,
    )

    expect(found?.topicId).toBe(multi?.topicIds[0])
  })

  it('dá nulo sem resposta no curso', () => {
    expect(findContinueStudying(catalog, [], angra)).toBeNull()
  })
})

describe('buildErrorNotebook', () => {
  it('conta as questões erradas sem repetir, na semana passada e na atual (§6)', () => {
    const [q1, q2] = catalog.questions
    const answers = [
      answer('2026-12-08T22:00:00Z', { questionId: q1.id, correct: false }),
      answer('2026-12-09T22:00:00Z', { questionId: q1.id, correct: false }),
      answer('2026-12-10T22:00:00Z', { questionId: q2.id, correct: false }),
      answer('2026-12-11T22:00:00Z', { questionId: q2.id, correct: true }),
      answer('2026-12-15T22:00:00Z', { questionId: q1.id, correct: false }),
    ]

    expect(buildErrorNotebook(answers, NOW)).toEqual({
      lastWeekStart: '2026-12-07',
      lastWeekEnd: '2026-12-13',
      lastWeekQuestions: 2,
      currentWeekQuestions: 1,
    })
  })
})

describe('rankStudent', () => {
  it('ordena por acertos e desempata pela taxa (§7)', () => {
    const crowd = [
      { correct: 30, answered: 40 },
      { correct: 20, answered: 25 },
      { correct: 20, answered: 40 },
      { correct: 5, answered: 10 },
    ]
    expect(rankStudent(crowd, { correct: 20, answered: 30 })).toEqual({
      position: 3,
      total: 5,
      correct: 20,
      answered: 30,
      gapToNext: 1,
    })
  })

  it('não tem quem alcançar em primeiro', () => {
    expect(rankStudent([{ correct: 3, answered: 9 }], { correct: 9, answered: 10 }).gapToNext).toBe(
      null,
    )
  })

  it('diz quantos acertos faltam para a posição de cima', () => {
    expect(
      rankStudent([{ correct: 18, answered: 20 }], { correct: 11, answered: 20 }).gapToNext,
    ).toBe(7)
  })
})

describe('findNextMockExam', () => {
  it('aponta o primeiro simulado do curso que o aluno não fez (§8)', () => {
    const [first, second] = mockExams.filter((exam) => exam.courseId === angra)
    const attempt = {
      id: '00000000-0000-4000-8000-000000000001',
      mockExamId: first.id,
      courseId: angra,
      startedAt: '2026-12-12T13:00:00Z',
      finishedAt: '2026-12-12T15:00:00Z',
      answers: [{ questionId: first.questionIds[0], choiceIndex: 0 }],
      correctCount: 1,
      timedOut: false,
    }

    expect(findNextMockExam(mockExams, { mockExamAttempts: [attempt] }, angra)).toMatchObject({
      status: 'pending',
      id: second.id,
    })
    expect(
      findNextMockExam(
        mockExams,
        { mockExamAttempts: [attempt, { ...attempt, mockExamId: second.id }] },
        angra,
      ),
    ).toMatchObject({ status: 'all-done', correct: 1, total: 1 })
  })

  it('diz que não há simulado num curso sem simulado', () => {
    expect(findNextMockExam([], { mockExamAttempts: [] }, angra)).toEqual({ status: 'none' })
  })
})

describe('buildHomeSummary', () => {
  it('monta o Início do aluno demo dentro do contrato', () => {
    const activity = buildDemoStudentHistory({
      catalog,
      mockExams,
      courseIds: [angra],
      now: NOW,
    })
    const summary = buildHomeSummary({
      catalog,
      mockExams,
      activity,
      crowdScores: [{ studentId: angra, name: 'Turma', correct: 1, answered: 2 }],
      courseId: angra,
      now: NOW,
    })

    expect(homeSummarySchema.parse(summary)).toEqual(summary)
    expect(summary.today).toBe('2026-12-17')
    expect(summary.dailyGoal.target).toBe(DAILY_GOAL_TARGET)
    expect(summary.errorNotebook.lastWeekQuestions).toBeGreaterThan(0)
    // Regras de Flashcards, §4.5: os vencidos sem teto, mais 20 novos.
    const { flashcards } = summary
    expect(flashcards).toMatchObject({ newToday: 20, reviewedToday: 0, deckSize: 143 })
    expect(flashcards?.reviewToday).toBeGreaterThan(0)
    expect(flashcards?.dueToday).toBe((flashcards?.reviewToday ?? 0) + (flashcards?.newToday ?? 0))
    expect(summary.course?.id).toBe(angra)
    expect(summary.rhythm.week[3]).toMatchObject({
      date: '2026-12-17',
      answered: summary.dailyGoal.answeredToday,
    })
  })

  it('sem curso, monta só o que é global e deixa nulo o que é do curso (§2.6)', () => {
    const activity = buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW })
    const summary = buildHomeSummary({
      catalog,
      mockExams,
      activity,
      crowdScores: [],
      courseId: null,
      now: NOW,
    })

    expect(homeSummarySchema.parse(summary)).toEqual(summary)
    // §2.11: sem curso, nem os flashcards do dia nem "Estudar" (D65).
    expect(summary).toMatchObject({
      courseId: null,
      course: null,
      flashcards: null,
      ranking: null,
      nextMockExam: null,
    })
    expect(summary.errorNotebook.lastWeekQuestions).toBeGreaterThan(0)
    expect(summary.continueStudying).not.toBeNull()
    expect(summary.continueStudying?.hasLearn).toBe(false)
    expect(summary.rhythm.week).toHaveLength(7)
  })

  it('o lote do dia desce a cada card revisado hoje (§5.1)', () => {
    const deck = catalog.flashcards.filter((card) => card.courseIds.includes(angra))
    const activity = {
      ...buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW }),
      flashcardReviews: deck.slice(0, 19).map((card, index) => ({
        id: card.id,
        flashcardId: card.id,
        knew: index % 2 === 0,
        grade: null,
        learningSteps: false,
        reviewedAt: NOW.toISOString(),
      })),
    }
    const input = { catalog, mockExams, crowdScores: [], courseId: angra, now: NOW }

    // Regras de Flashcards, §4.5: 19 novos vistos hoje, de 20; nenhum vencido. Os 9 "não
    // sabia" voltam em 15 minutos (§3.12) e ainda não venceram.
    expect(buildHomeSummary({ ...input, activity }).flashcards).toEqual({
      dueToday: 1,
      reviewToday: 0,
      newToday: 1,
      reviewedToday: 19,
      returningCount: 9,
      nextReturnAt: '2026-12-17T15:15:00.000Z',
      deckSize: 143,
    })
    const done = {
      ...activity,
      flashcardReviews: [
        ...activity.flashcardReviews,
        {
          id: deck[19].id,
          flashcardId: deck[19].id,
          knew: true,
          grade: 'good' as const,
          learningSteps: true,
          reviewedAt: NOW.toISOString(),
        },
      ],
    }
    expect(buildHomeSummary({ ...input, activity: done }).flashcards?.dueToday).toBe(0)
  })

  it('conta tudo no relógio real: a resposta das 23h50 fica no dia dela (§9.1)', () => {
    const question = catalog.questions.find((item) => item.courseIds.includes(angra))
    if (!question) throw new Error('questão de Angra ausente')
    const activity = {
      ...buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW }),
      questionAnswers: [
        // Quinta, 17/12, 23h50 de Brasília.
        answer('2026-12-18T02:50:00Z', { questionId: question.id }),
      ],
    }
    const input = { catalog, mockExams, crowdScores: [], courseId: angra, activity }

    const lateThursday = buildHomeSummary({ ...input, now: new Date('2026-12-18T02:55:00Z') })
    const friday = buildHomeSummary({ ...input, now: new Date('2026-12-18T03:05:00Z') })

    expect(lateThursday).toMatchObject({ today: '2026-12-17', dailyGoal: { answeredToday: 1 } })
    expect(lateThursday.ranking?.correct).toBe(1)
    expect(friday).toMatchObject({ today: '2026-12-18', dailyGoal: { answeredToday: 0 } })
    expect(friday.streak).toEqual({ days: 1, studiedToday: false })
    expect(friday.rhythm.week[3]).toMatchObject({ date: '2026-12-17', answered: 1 })
  })

  it('a meta e o lote seguem as preferências do aluno (ADR 0006, decisão 1)', () => {
    const activity = buildDemoStudentHistory({ catalog, mockExams, courseIds: [angra], now: NOW })
    const summary = buildHomeSummary({
      catalog,
      mockExams,
      activity,
      crowdScores: [],
      courseId: angra,
      now: NOW,
      preferences: { dailyGoal: 35, flashcardsPerDay: 8 },
    })

    expect(summary.dailyGoal.target).toBe(35)
    // O limite é só dos novos (regras de Flashcards, §4.5).
    expect(summary.flashcards?.newToday).toBe(8)
    expect(summary.flashcards?.dueToday).toBe((summary.flashcards?.reviewToday ?? 0) + 8)
  })
})
