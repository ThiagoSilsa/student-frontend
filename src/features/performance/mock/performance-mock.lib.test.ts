import { beforeAll, describe, expect, it } from 'vitest'

import {
  buildCrowdQuestionLines,
  buildDemoMockExams,
  buildDemoStudentHistory,
  parseStudyCatalog,
  readRawSeed,
} from '#/shared/mocks/demo-world'
import type { QuestionAnswer, QuizAnswer } from '#/shared/types/student-activity.types'
import type { MockExam, Question, StudyCatalog } from '#/shared/types/study-catalog.types'
import { buildDisciplineScheme } from '#/shared/lib/course-syllabus.lib'

import { performanceSchema, performanceSubjectsSchema } from '../schemas/performance.schema'
import {
  answersByQuestion,
  answersInPeriod,
  buildClassmateLines,
  buildDisciplineLines,
  buildEvolution,
  buildMockExamHistory,
  buildMostMissed,
  buildPerformance,
  buildPerformanceSubjects,
  buildQuizHistory,
  buildSubjectLines,
  countReviewedSummaries,
  hasCourseQuizzes,
  questionLines,
  statementPreview,
} from './performance-mock.lib'

let catalog: StudyCatalog
let mockExams: MockExam[]
let angra: string
let q1: Question
let q2: Question
let otherDiscipline: Question

// Quarta, 16/12/2026, 12h em Brasília.
const NOW = new Date('2026-12-16T15:00:00.000Z')

let counter = 0
function answer(question: Question, answeredAt: string, correct: boolean): QuestionAnswer {
  counter += 1
  return {
    id: `00000000-0000-4000-8000-${String(counter).padStart(12, '0')}`,
    questionId: question.id,
    choiceIndex: correct ? question.correctIndex : (question.correctIndex + 1) % 4,
    correct,
    answeredAt,
    origin: 'questions',
    notebookId: null,
  }
}

function disciplineOf(question: Question): string {
  return catalog.topics.find((topic) => topic.id === question.topicIds[0])?.disciplineId ?? ''
}

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  mockExams = buildDemoMockExams(catalog)
  angra = catalog.courses.find((course) => course.kind === 'contest')?.id ?? ''
  q1 = catalog.questions[0]
  q2 = catalog.questions.find(
    (question) =>
      question.topicIds.length === 1 &&
      question.topicIds[0] === q1.topicIds[0] &&
      question.id !== q1.id,
  ) as Question
  otherDiscipline = catalog.questions.find(
    (question) => disciplineOf(question) !== disciplineOf(q1),
  ) as Question
})

describe('answersByQuestion', () => {
  it('agrupa por questão, da mais antiga à mais recente', () => {
    const late = answer(q1, '2026-12-15T10:00:00.000Z', true)
    const early = answer(q1, '2026-12-14T10:00:00.000Z', false)
    expect(answersByQuestion([late, early]).get(q1.id)).toEqual([early, late])
  })
})

describe('buildDisciplineLines (regras de Desempenho, §4)', () => {
  it('soma por disciplina e assunto, com erros pendentes pela última resposta', () => {
    const answers = [
      answer(q1, '2026-12-14T10:00:00.000Z', false),
      answer(q1, '2026-12-15T10:00:00.000Z', true),
      answer(q2, '2026-12-15T11:00:00.000Z', false),
      answer(otherDiscipline, '2026-12-15T12:00:00.000Z', true),
    ]
    const lines = buildDisciplineLines(catalog, answers)
    const first = lines.find((line) => line.id === disciplineOf(q1))

    expect(lines).toHaveLength(2)
    expect(first).toMatchObject({ answered: 3, correct: 1, questions: 2, pendingErrors: 1 })
    expect(first?.topics).toEqual([
      {
        id: q1.topicIds[0],
        name: catalog.topics.find((topic) => topic.id === q1.topicIds[0])?.name,
        answered: 3,
        correct: 1,
        questions: 2,
        pendingErrors: 1,
      },
    ])
  })

  it('segue a ordem da classificação e ignora questão fora do catálogo', () => {
    const ghost = { ...q1, id: '99999999-9999-4999-8999-999999999999' }
    const lines = buildDisciplineLines(catalog, [
      answer(otherDiscipline, '2026-12-15T12:00:00.000Z', true),
      answer(q1, '2026-12-15T12:00:00.000Z', true),
      answer(ghost, '2026-12-15T12:00:00.000Z', true),
    ])
    const orders = lines.map(
      (line) => catalog.disciplines.find((discipline) => discipline.id === line.id)?.order ?? 0,
    )
    expect(orders).toEqual([...orders].sort((a, b) => a - b))
    expect(lines.reduce((sum, line) => sum + line.answered, 0)).toBe(2)
  })

  it('sem resposta, não há linha', () => {
    expect(buildDisciplineLines(catalog, [])).toEqual([])
  })

  it('questão em dois assuntos conta nos dois, e uma vez só na disciplina (§4.5)', () => {
    const multi = catalog.questions.find((question) => question.code === 100032) as Question
    const [main, second] = multi.topicIds
    const lines = buildDisciplineLines(catalog, [
      answer(multi, '2026-12-14T10:00:00.000Z', false),
      answer(multi, '2026-12-15T10:00:00.000Z', true),
    ])
    const counted = { answered: 2, correct: 1, questions: 1, pendingErrors: 0 }

    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatchObject({ id: disciplineOf(multi), ...counted })
    expect(lines[0].topics.map((topic) => topic.id).sort()).toEqual([main, second].sort())
    expect(lines[0].topics.every((topic) => topic.answered === 2 && topic.questions === 1)).toBe(
      true,
    )
  })

  it('questão em duas disciplinas conta uma vez em cada uma (§4.5)', () => {
    const foreignTopic = catalog.topics.find(
      (topic) => topic.parentId === null && topic.disciplineId !== disciplineOf(q1),
    )
    const crossed = { ...q1, topicIds: [q1.topicIds[0], foreignTopic?.id ?? ''] }
    const lines = buildDisciplineLines({ ...catalog, questions: [crossed] }, [
      answer(crossed, '2026-12-15T10:00:00.000Z', true),
    ])

    expect(lines).toHaveLength(2)
    expect(lines.every((line) => line.answered === 1 && line.topics.length === 1)).toBe(true)
  })
})

describe('buildEvolution (§5)', () => {
  it('tem 28 dias e 12 semanas com zeros, até hoje e a semana em andamento', () => {
    const evolution = buildEvolution([], NOW)
    expect(evolution.days).toHaveLength(28)
    expect(evolution.days.at(-1)).toEqual({ start: '2026-12-16', answered: 0, correct: 0 })
    expect(evolution.days[0].start).toBe('2026-11-19')
    expect(evolution.weeks).toHaveLength(12)
    expect(evolution.weeks.at(-1)?.start).toBe('2026-12-14')
  })

  it('conta no dia e na semana de Brasília, e ignora o que passa de agora', () => {
    const evolution = buildEvolution(
      [
        answer(q1, '2026-12-16T02:30:00.000Z', true), // 15/12, 23h30 em Brasília
        answer(q1, '2026-12-16T10:00:00.000Z', false),
        answer(q1, '2026-12-16T16:00:00.000Z', true), // depois de agora
        answer(q1, '2026-12-01T10:00:00.000Z', true), // semana de 30/11
      ],
      NOW,
    )
    expect(evolution.days.find((day) => day.start === '2026-12-15')).toMatchObject({
      answered: 1,
      correct: 1,
    })
    expect(evolution.days.at(-1)).toMatchObject({ answered: 1, correct: 0 })
    expect(evolution.weeks.at(-1)).toMatchObject({ answered: 2, correct: 1 })
    expect(evolution.weeks.find((week) => week.start === '2026-11-30')).toMatchObject({
      answered: 1,
    })
  })
})

describe('statementPreview (§6.2)', () => {
  it('tira a marcação e corta no limite', () => {
    expect(statementPreview('**Assinale** a  correta.')).toBe('Assinale a correta.')
    const long = 'palavra '.repeat(40)
    const preview = statementPreview(long)
    expect(preview.endsWith('…')).toBe(true)
    expect(preview.length).toBeLessThanOrEqual(141)
  })
})

describe('buildMostMissed (§6)', () => {
  it('ordena por erros e, no empate, pelo erro mais recente', () => {
    const answers = [
      answer(q1, '2026-12-10T10:00:00.000Z', false),
      answer(q1, '2026-12-11T10:00:00.000Z', true),
      answer(q2, '2026-12-12T10:00:00.000Z', false),
      answer(otherDiscipline, '2026-12-09T10:00:00.000Z', false),
      answer(otherDiscipline, '2026-12-09T11:00:00.000Z', false),
    ]
    const missed = buildMostMissed(catalog, answers)

    expect(missed.map((item) => item.questionId)).toEqual([otherDiscipline.id, q2.id, q1.id])
    expect(missed[2]).toMatchObject({ code: q1.code, wrong: 1, attempts: 2, lastCorrect: true })
    expect(missed[2].history.map((item) => item.correct)).toEqual([true, false])
  })

  it('não traz questão nunca errada e para em 10', () => {
    expect(buildMostMissed(catalog, [answer(q1, '2026-12-10T10:00:00.000Z', true)])).toEqual([])
    const many = catalog.questions
      .slice(0, 15)
      .map((question) => answer(question, '2026-12-10T10:00:00.000Z', false))
    expect(buildMostMissed(catalog, many)).toHaveLength(10)
  })
})

describe('buildMockExamHistory (§7)', () => {
  it('traz as tentativas de todos os cursos, da mais recente à mais antiga', () => {
    const exam = mockExams[0]
    const base = {
      mockExamId: exam.id,
      courseId: exam.courseId,
      startedAt: '2026-12-01T10:00:00.000Z',
      answers: [{ questionId: exam.questionIds[0], choiceIndex: 0 }],
      correctCount: 1,
      timedOut: false,
    }
    const history = buildMockExamHistory(catalog, mockExams, [
      {
        ...base,
        id: '10000000-0000-4000-8000-000000000001',
        finishedAt: '2026-12-01T11:00:00.000Z',
      },
      {
        ...base,
        id: '10000000-0000-4000-8000-000000000002',
        finishedAt: '2026-12-05T11:00:00.000Z',
        timedOut: true,
      },
      {
        ...base,
        id: '10000000-0000-4000-8000-000000000003',
        mockExamId: angra,
        finishedAt: '2026-12-06T11:00:00.000Z',
      },
    ])

    expect(history.map((item) => item.attemptId)).toEqual([
      '10000000-0000-4000-8000-000000000002',
      '10000000-0000-4000-8000-000000000001',
    ])
    expect(history[0]).toMatchObject({ name: exam.name, questionCount: 1, timedOut: true })
    expect(history[0].courseShortName).not.toBeNull()
  })
})

describe('buildQuizHistory (§8)', () => {
  it('conta vistos e dominados pela última resposta de cada item', () => {
    const quiz = catalog.quizzes[0]
    const [a, b] = quiz.items
    const answerTo = (itemId: string, at: string, correct: boolean): QuizAnswer => ({
      id: `20000000-0000-4000-8000-${at.replace(/\D/g, '').slice(0, 12)}`,
      quizId: quiz.id,
      itemId,
      answer: 'x',
      correct,
      answeredAt: at,
    })
    const history = buildQuizHistory(catalog, [
      answerTo(a.id, '2026-12-10T10:00:00.000Z', false),
      answerTo(a.id, '2026-12-11T10:00:00.000Z', true),
      answerTo(b.id, '2026-12-12T10:00:00.000Z', false),
      answerTo('30000000-0000-4000-8000-000000000000', '2026-12-13T10:00:00.000Z', true),
    ])

    expect(history).toEqual([
      expect.objectContaining({
        quizId: quiz.id,
        itemCount: quiz.items.length,
        seen: 2,
        mastered: 1,
        answers: 3,
        correct: 1,
        lastAnsweredAt: '2026-12-12T10:00:00.000Z',
      }),
    ])
  })

  it('sem resposta, não há quiz no histórico', () => {
    expect(buildQuizHistory(catalog, [])).toEqual([])
  })
})

describe('countReviewedSummaries', () => {
  it('vale o último registro de cada resumo', () => {
    const id = catalog.summaries[0].id
    const other = catalog.summaries[1].id
    expect(
      countReviewedSummaries([
        { summaryId: id, reviewedAt: '2026-12-10T10:00:00.000Z', reviewed: true },
        { summaryId: id, reviewedAt: '2026-12-11T10:00:00.000Z', reviewed: false },
        { summaryId: other, reviewedAt: '2026-12-11T10:00:00.000Z', reviewed: true },
      ]),
    ).toBe(1)
  })
})

describe('buildPerformance', () => {
  it('monta o Desempenho do aluno demo dentro do contrato', () => {
    const activity = buildDemoStudentHistory({
      catalog,
      mockExams,
      courseIds: catalog.courses.filter((course) => course.kind === 'contest').map((c) => c.id),
      now: NOW,
    })
    const performance = buildPerformance({ catalog, mockExams, activity, now: NOW })

    expect(performanceSchema.parse(performance)).toEqual(performance)
    expect(performance.today).toBe('2026-12-16')
    expect(performance.summary.answered).toBe(activity.questionAnswers.length)
    expect(performance.summary.mockExams).toBe(activity.mockExamAttempts.length)
    expect(performance.mostMissed.length).toBeGreaterThan(0)
    expect(performance.mockExams.length).toBe(activity.mockExamAttempts.length)
    // §4.20 (D68): sem curso, o histórico de quizzes vazio não leva aos quizzes.
    expect(performance.hasQuizzes).toBe(false)
    expect(buildPerformance({ catalog, mockExams, activity, now: NOW, courseId: angra })).toEqual({
      ...performance,
      mostMissed: expect.any(Array),
      quizzes: expect.any(Array),
      hasQuizzes: true,
    })
  })
})

describe('hasCourseQuizzes (§4.20, D68)', () => {
  it('leva aos quizzes só com um curso que tem quiz', () => {
    expect(hasCourseQuizzes(catalog, angra)).toBe(true)
    expect(hasCourseQuizzes(catalog, null)).toBe(false)
    expect(hasCourseQuizzes({ quizzes: [] }, angra)).toBe(false)
    expect(hasCourseQuizzes(catalog, '00000000-0000-4000-8000-000000000999')).toBe(false)
  })
})

describe('answersInPeriod (§4.6)', () => {
  it('conta os dias de Brasília, os dois extremos incluídos, e nada depois de agora', () => {
    const answers = [
      // 30/11 23h em Brasília: fora.
      answer(q1, '2026-12-01T02:00:00.000Z', true),
      // 01/12 0h em Brasília: dentro.
      answer(q1, '2026-12-01T03:00:00.000Z', true),
      // 16/12 11h em Brasília: dentro.
      answer(q1, '2026-12-16T14:00:00.000Z', false),
      // 16/12 13h em Brasília, depois de agora: fora.
      answer(q1, '2026-12-16T16:00:00.000Z', false),
    ]
    expect(
      answersInPeriod(answers, { from: '2026-12-01', to: '2026-12-16' }, NOW).map(
        (item) => item.id,
      ),
    ).toEqual([answers[1].id, answers[2].id])
  })
})

describe('com curso, pelo edital, e "Fora do edital" (§4.18)', () => {
  const named = (shortName: string) => {
    const course = catalog.courses.find((item) => item.shortName === shortName)
    if (!course) throw new Error(`a amostra precisa de ${shortName}`)
    return course
  }
  const topicNamed = (prefix: string) =>
    catalog.topics.find((topic) => topic.name.startsWith(prefix))?.id ?? ''
  /** Uma questão de um curso com o assunto principal. */
  const questionOf = (courseId: string, topicId: string) => {
    const found = catalog.questions.find(
      (item) => item.topicIds[0] === topicId && item.courseIds.includes(courseId),
    )
    if (!found) throw new Error('a amostra precisa da questão')
    return found
  }

  it('em São Gonçalo, a Tortura conta em Legislação Extravagante, sem Direitos Humanos', () => {
    const sg = named('GM São Gonçalo')
    const question = questionOf(sg.id, topicNamed('Lei 9.455'))
    const lines = buildSubjectLines(
      catalog,
      [answer(question, '2026-12-12T10:00:00.000Z', true)],
      sg.id,
    )

    expect(lines.disciplines.map((line) => line.name)).toEqual(['Legislação Extravagante'])
    expect(lines.disciplines[0].id).toBe(
      sg.syllabus.find((section) => section.name === 'Legislação Extravagante')?.id,
    )
    expect(lines.outOfSyllabus).toBeNull()
    // Em Angra, a mesma resposta conta em Direitos Humanos.
    const inAngra = buildSubjectLines(
      catalog,
      [answer(question, '2026-12-12T10:00:00.000Z', true)],
      named('GCM Angra').id,
    )
    expect(inAngra.disciplines.map((line) => line.name)).toEqual(['Direitos Humanos'])
  })

  it('o que o edital não cobre vai para "Fora do edital", pela disciplina do sistema', () => {
    const sg = named('GM São Gonçalo')
    const angraCourse = named('GCM Angra')
    // O uso da força está só no edital de Angra.
    const outside = questionOf(angraCourse.id, topicNamed('Uso da força'))
    const inside = questionOf(sg.id, topicNamed('Lei 9.455'))
    const answers = [
      answer(outside, '2026-12-12T10:00:00.000Z', false),
      answer(outside, '2026-12-12T11:00:00.000Z', true),
      answer(inside, '2026-12-12T12:00:00.000Z', true),
    ]
    const lines = buildSubjectLines(catalog, answers, sg.id)

    expect(lines.disciplines.map((line) => line.name)).toEqual(['Legislação Extravagante'])
    expect(lines.outOfSyllabus).toMatchObject({
      answered: 2,
      correct: 1,
      questions: 1,
      pendingErrors: 0,
    })
    expect(lines.outOfSyllabus?.disciplines.map((line) => line.name)).toEqual(['Direitos Humanos'])
    expect(lines.outOfSyllabus?.disciplines[0].topics.map((topic) => topic.id)).toEqual([
      topicNamed('Uso da força'),
    ])
    // Sem curso, não há grupo: a classificação do sistema.
    const plain = buildSubjectLines(catalog, answers, null)
    expect(plain.outOfSyllabus).toBeNull()
    expect(plain.disciplines.map((line) => line.name)).toEqual(['Direitos Humanos'])
  })

  it('a aba leva o grupo com a turma e os atalhos nas disciplinas de dentro, e a rosca conta tudo', () => {
    const sg = named('GM São Gonçalo')
    const outside = questionOf(named('GCM Angra').id, topicNamed('Uso da força'))
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: [answer(outside, '2026-12-12T10:00:00.000Z', false)] },
      courseId: sg.id,
      period: { period: '7d' as const, from: '2026-12-10', to: '2026-12-16' },
      crowd: [],
      now: NOW,
    })

    expect(performanceSubjectsSchema.parse(result)).toEqual(result)
    expect(result.totals).toEqual({ answered: 1, correct: 0 })
    expect(result.disciplines).toEqual([])
    const system = buildDisciplineScheme(catalog, null)
    const [outsideDiscipline] = result.outOfSyllabus?.disciplines ?? []
    const inCatalog = catalog.questions.filter((question) => question.courseIds.length > 0)
    expect(outsideDiscipline).toMatchObject({
      name: 'Direitos Humanos',
      percentile: null,
      // §4.21 (D70): São Gonçalo não tem questão do uso da força; o atalho
      // vai a "Todas as questões" e conta o catálogo inteiro.
      questionsScope: 'all',
      questionCount: inCatalog.filter((question) =>
        system.questionDisciplineIds(question).includes(outsideDiscipline.id),
      ).length,
      hasLearn: false,
    })
    expect(outsideDiscipline.questionCount).toBeGreaterThan(0)
    expect(outsideDiscipline.topics[0]).toMatchObject({
      questionsScope: 'all',
      questionCount: inCatalog.filter((question) =>
        question.topicIds.includes(topicNamed('Uso da força')),
      ).length,
    })
    expect(outsideDiscipline.topics[0].questionCount).toBeGreaterThan(0)
  })

  it('as mais erradas e o histórico de quizzes dizem a disciplina do edital', () => {
    const sg = named('GM São Gonçalo')
    const question = questionOf(sg.id, topicNamed('Lei 9.455'))
    const wrong = [answer(question, '2026-12-12T10:00:00.000Z', false)]
    expect(buildMostMissed(catalog, wrong, sg.id)[0].disciplineName).toBe('Legislação Extravagante')
    expect(buildMostMissed(catalog, wrong)[0].disciplineName).toBe('Direitos Humanos')

    const susp = catalog.quizzes.find((quiz) => quiz.name.startsWith('SUSP'))
    if (!susp) throw new Error('a amostra precisa do quiz do SUSP')
    const quizAnswers: QuizAnswer[] = [
      {
        id: '50000000-0000-4000-8000-000000000001',
        quizId: susp.id,
        itemId: susp.items[0].id,
        answer: 'x',
        correct: true,
        answeredAt: '2026-12-12T10:00:00.000Z',
      },
    ]
    expect(buildQuizHistory(catalog, quizAnswers, sg.id)[0].disciplineName).toBe(
      'Conhecimentos Específicos',
    )
    expect(buildQuizHistory(catalog, quizAnswers)[0].disciplineName).toBe('Legislação da Guarda')
  })
})

describe('buildPerformanceSubjects (§4.6 a §4.10)', () => {
  const PERIOD = { period: '7d' as const, from: '2026-12-10', to: '2026-12-16' }
  /** Dez respostas a `question` no dia, `correct` delas certas. */
  const ten = (question: Question, day: string, correct: number) =>
    Array.from({ length: 10 }, (_, index) =>
      answer(question, `${day}T1${index}:00:00.000Z`, index < correct),
    )
  /** Um colega com `correct` de 10 na questão (por padrão, `q1`). */
  const classmate = (correct: number, question = q1) => ({
    studentId: `c-${correct}-${question.id}`,
    questions: new Map([[question.id, { answered: 10, correct }]]),
  })

  it('conta só o período, com a rosca e as linhas, e o percentil da turma', () => {
    const answers = [...ten(q1, '2026-12-12', 7), answer(q1, '2026-12-01T15:00:00.000Z', false)]
    const crowd = [classmate(3), classmate(5), classmate(7), classmate(7), classmate(9)]
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: answers },
      courseId: angra,
      period: PERIOD,
      crowd,
      now: NOW,
    })

    expect(performanceSubjectsSchema.parse(result)).toEqual(result)
    expect(result).toMatchObject({
      courseId: angra,
      classSize: 5,
      period: '7d',
      from: '2026-12-10',
      to: '2026-12-16',
      totals: { answered: 10, correct: 7 },
    })
    const [discipline] = result.disciplines
    expect(discipline).toMatchObject({ answered: 10, correct: 7, percentile: 60, classmates: 5 })
    expect(discipline.topics[0]).toMatchObject({
      id: q1.topicIds[0],
      percentile: 60,
      classmates: 5,
    })
  })

  it('sem curso: sem turma, e os atalhos contam o catálogo inteiro (§4.15, D57)', () => {
    const input = {
      catalog,
      activity: { questionAnswers: ten(q1, '2026-12-12', 7) },
      period: PERIOD,
      crowd: [],
      now: NOW,
    }
    const result = buildPerformanceSubjects({ ...input, courseId: null })
    const inAngra = buildPerformanceSubjects({ ...input, courseId: angra })

    expect(performanceSubjectsSchema.parse(result)).toEqual(result)
    expect(result).toMatchObject({ courseId: null, classSize: 0 })
    expect(result.disciplines[0].percentile).toBeNull()
    const topicId = q1.topicIds[0]
    const inScope = catalog.questions.filter(
      (question) => question.courseIds.length > 0 && question.topicIds.includes(topicId),
    )
    expect(result.disciplines[0].topics[0].questionCount).toBe(inScope.length)
    expect(result.disciplines[0].questionCount).toBeGreaterThanOrEqual(
      inAngra.disciplines[0].questionCount,
    )
    // §4.21: sem curso, Questões já é o catálogo inteiro, e o atalho vai sem escopo.
    expect(result.disciplines[0].questionsScope).toBeNull()
    expect(result.disciplines[0].topics[0].questionsScope).toBeNull()
    expect(inAngra.disciplines[0].questionsScope).toBe('course')
    expect(inAngra.disciplines[0].topics[0].questionsScope).toBe('course')
  })

  it('a disciplina do colega soma as questões dela', () => {
    const scheme = buildDisciplineScheme(catalog, angra)
    const [section] = scheme.questionDisciplineIds(q1)
    const sibling = catalog.questions.find(
      (question) =>
        question.topicIds.length === 1 &&
        question.topicIds[0] !== q1.topicIds[0] &&
        question.courseIds.includes(angra) &&
        scheme.questionDisciplineIds(question)[0] === section,
    )
    if (!sibling) throw new Error('a disciplina precisa de dois assuntos')
    // Cada colega: 5 de 10 em cada questão = 10 de 20 na disciplina (50%).
    const crowd = Array.from({ length: 5 }, (_, index) => ({
      studentId: `c-${index}`,
      questions: new Map([
        [q1.id, { answered: 10, correct: 5 }],
        [sibling.id, { answered: 10, correct: 5 }],
      ]),
    }))
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: ten(q1, '2026-12-12', 6) },
      courseId: angra,
      period: PERIOD,
      crowd,
      now: NOW,
    })
    expect(result.disciplines[0]).toMatchObject({ percentile: 100, classmates: 5 })
  })

  it('poucas respostas do aluno, ou poucos colegas, dão nulo', () => {
    const few = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: ten(q1, '2026-12-12', 7).slice(0, 9) },
      courseId: angra,
      period: PERIOD,
      crowd: [classmate(3), classmate(5), classmate(7), classmate(7), classmate(9)],
      now: NOW,
    })
    expect(few.disciplines[0]).toMatchObject({ percentile: null, classmates: 5 })
    const lonely = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: ten(q1, '2026-12-12', 7) },
      courseId: angra,
      period: PERIOD,
      crowd: [classmate(3), classmate(5)],
      now: NOW,
    })
    expect(lonely.disciplines[0]).toMatchObject({ percentile: null, classmates: 2 })
  })

  it('conta as questões do curso e o conteúdo do Aprendizado de cada linha (§4.10)', () => {
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: ten(q1, '2026-12-12', 7) },
      courseId: angra,
      period: PERIOD,
      crowd: [],
      now: NOW,
    })
    const [discipline] = result.disciplines
    const topicId = q1.topicIds[0]
    expect(discipline.topics[0].questionCount).toBe(
      catalog.questions.filter(
        (question) => question.courseIds.includes(angra) && question.topicIds.includes(topicId),
      ).length,
    )
    expect(discipline.questionCount).toBeGreaterThanOrEqual(discipline.topics[0].questionCount)
    const hasLearn = [...catalog.summaries, ...catalog.mindMaps].some(
      (item) => item.topicId === topicId && item.courseIds.includes(angra),
    )
    expect(discipline.topics[0].hasLearn).toBe(hasLearn)
    if (hasLearn) expect(discipline.hasLearn).toBe(true)
  })

  it('sem curso, nenhuma linha tem "Estudar assunto" (§4.20, D68)', () => {
    const result = buildPerformanceSubjects({
      catalog,
      activity: {
        questionAnswers: [...ten(q1, '2026-12-12', 7), ...ten(otherDiscipline, '2026-12-12', 3)],
      },
      courseId: null,
      period: PERIOD,
      crowd: [],
      now: NOW,
    })
    // Com curso, o mesmo assunto tem conteúdo no Aprendizado: a ausência é da falta de curso.
    expect(
      [...catalog.summaries, ...catalog.mindMaps].some((item) => item.topicId === q1.topicIds[0]),
    ).toBe(true)
    expect(result.disciplines.length).toBeGreaterThan(0)
    for (const discipline of result.disciplines) {
      expect(discipline.hasLearn).toBe(false)
      expect(discipline.topics.every((topic) => !topic.hasLearn)).toBe(true)
    }
    // "Resolver questões" continua, no catálogo inteiro (§4.15).
    expect(result.disciplines[0].questionCount).toBeGreaterThan(0)
  })

  it('sem curso com as questões, zero questões e nenhum conteúdo', () => {
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: ten(q1, '2026-12-12', 7) },
      courseId: '00000000-0000-4000-8000-000000000999',
      period: PERIOD,
      crowd: [],
      now: NOW,
    })
    expect(result.disciplines[0]).toMatchObject({ questionCount: 0, hasLearn: false })
  })

  it('sem resposta no período, a rosca e a tabela ficam vazias', () => {
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: [answer(q1, '2026-11-01T15:00:00.000Z', true)] },
      courseId: angra,
      period: PERIOD,
      crowd: [],
      now: NOW,
    })
    expect(result.totals).toEqual({ answered: 0, correct: 0 })
    expect(result.disciplines).toEqual([])
  })

  it('com a turma fictícia e o aluno demo, fica dentro do contrato', () => {
    const activity = buildDemoStudentHistory({
      catalog,
      mockExams,
      courseIds: catalog.courses.filter((course) => course.kind === 'contest').map((c) => c.id),
      now: NOW,
    })
    const period = { period: '30d' as const, from: '2026-11-17', to: '2026-12-16' }
    const result = buildPerformanceSubjects({
      catalog,
      activity,
      courseId: angra,
      period,
      crowd: buildCrowdQuestionLines({ catalog, courseId: angra, ...period, now: NOW }),
      now: NOW,
    })
    expect(performanceSubjectsSchema.parse(result)).toEqual(result)
    expect(result.classSize).toBe(30)
    expect(result.disciplines.some((discipline) => discipline.percentile !== null)).toBe(true)
  })
})

describe('a turma conta por questão, como o aluno (§4.19, premissa V10)', () => {
  const PERIOD = { period: '7d' as const, from: '2026-12-10', to: '2026-12-16' }
  const named = (shortName: string) => {
    const course = catalog.courses.find((item) => item.shortName === shortName)
    if (!course) throw new Error(`a amostra precisa de ${shortName}`)
    return course.id
  }
  /** A questão com dois assuntos da mesma disciplina, em Angra, em São Gonçalo e sem curso. */
  const twoTopics = () => {
    const schemes = [angra, named('GM São Gonçalo'), null].map((courseId) =>
      buildDisciplineScheme(catalog, courseId),
    )
    const found = catalog.questions.find(
      (question) =>
        question.topicIds.length === 2 &&
        question.courseIds.includes(angra) &&
        schemes.every((scheme) => scheme.questionDisciplineIds(question).length === 1),
    )
    if (!found) throw new Error('a amostra precisa da questão com dois assuntos')
    return found
  }
  /** Outra questão de um assunto só, na mesma disciplina do edital de Angra. */
  const sameSection = (question: Question) => {
    const scheme = buildDisciplineScheme(catalog, angra)
    const [section] = scheme.questionDisciplineIds(question)
    const found = catalog.questions.find(
      (item) =>
        item.topicIds.length === 1 &&
        item.courseIds.includes(angra) &&
        scheme.questionDisciplineIds(item)[0] === section,
    )
    if (!found) throw new Error('a amostra precisa de outra questão da disciplina')
    return found
  }
  /** `count` respostas a `question` no dia, `correct` delas certas. */
  const some = (question: Question, count: number, correct: number) =>
    Array.from({ length: count }, (_, index) =>
      answer(question, `2026-12-12T1${index}:00:00.000Z`, index < correct),
    )

  it('a questão de dois assuntos da mesma disciplina conta uma vez na disciplina e uma em cada assunto', () => {
    const question = twoTopics()
    const crowd = [
      { studentId: 'c', questions: new Map([[question.id, { answered: 6, correct: 3 }]]) },
    ]
    for (const courseId of [angra, named('GM São Gonçalo'), null]) {
      const scheme = buildDisciplineScheme(catalog, courseId)
      const [lines] = buildClassmateLines(catalog, crowd, scheme)
      const [disciplineId] = scheme.questionDisciplineIds(question)
      expect(lines.disciplines.get(disciplineId)).toEqual({ answered: 6, correct: 3 })
      expect(lines.disciplines.size).toBe(1)
      for (const topicId of question.topicIds) {
        expect(lines.topics.get(topicId)).toEqual({ answered: 6, correct: 3 })
      }
    }
  })

  it('o aluno e os colegas usam a mesma chave da questão', () => {
    const question = twoTopics()
    const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
    const keys = questionLines(question, topics, buildDisciplineScheme(catalog, angra))
    expect(keys.topicIds).toEqual(question.topicIds)
    expect(keys.disciplineIds).toHaveLength(1)
    // Questão que saiu do catálogo não entra para o colega.
    const crowd = [{ studentId: 'c', questions: new Map([['sumiu', { answered: 9, correct: 9 }]]) }]
    const [lines] = buildClassmateLines(catalog, crowd, buildDisciplineScheme(catalog, angra))
    expect(lines.disciplines.size + lines.topics.size).toBe(0)
  })

  it('o percentil da disciplina usa a questão contada uma vez', () => {
    const question = twoTopics()
    const other = sameSection(question)
    // Cada colega: 3 de 6 na questão de dois assuntos e 4 de 4 na outra = 7 de 10 (70%).
    // Contando a primeira duas vezes, seriam 10 de 16 (62,5%), abaixo do aluno.
    const crowd = Array.from({ length: 5 }, (_, index) => ({
      studentId: `c-${index}`,
      questions: new Map([
        [question.id, { answered: 6, correct: 3 }],
        [other.id, { answered: 4, correct: 4 }],
      ]),
    }))
    // O aluno: 7 de 10 na disciplina (70%), igual a todos os colegas.
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: [...some(question, 6, 3), ...some(other, 4, 4)] },
      courseId: angra,
      period: PERIOD,
      crowd,
      now: NOW,
    })
    const [discipline] = result.disciplines
    expect(discipline).toMatchObject({ answered: 10, correct: 7, percentile: 50, classmates: 5 })
  })

  it('com poucas respostas contadas uma vez, o colega fica fora da conta', () => {
    const question = twoTopics()
    // 5 respostas na questão de dois assuntos: 5 na disciplina, e não 10.
    const crowd = Array.from({ length: 5 }, (_, index) => ({
      studentId: `c-${index}`,
      questions: new Map([[question.id, { answered: 5, correct: 5 }]]),
    }))
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: some(question, 10, 7) },
      courseId: angra,
      period: PERIOD,
      crowd,
      now: NOW,
    })
    expect(result.disciplines[0]).toMatchObject({ percentile: null, classmates: 0 })
  })

  it('vale para as disciplinas de "Fora do edital", e o grupo segue sem turma', () => {
    const question = twoTopics()
    const free = catalog.courses.find((course) => course.kind === 'free')
    if (!free) throw new Error('a amostra precisa do curso livre')
    const crowd = Array.from({ length: 5 }, (_, index) => ({
      studentId: `c-${index}`,
      questions: new Map([[question.id, { answered: 6, correct: 6 }]]),
    }))
    const result = buildPerformanceSubjects({
      catalog,
      activity: { questionAnswers: some(question, 10, 7) },
      courseId: free.id,
      period: PERIOD,
      crowd,
      now: NOW,
    })
    expect(performanceSubjectsSchema.parse(result)).toEqual(result)
    expect(result.outOfSyllabus).not.toHaveProperty('percentile')
    // Os colegas têm 6 respostas na disciplina (não 12): ficam fora da conta.
    expect(result.outOfSyllabus?.disciplines[0]).toMatchObject({
      percentile: null,
      classmates: 0,
    })
  })
})
