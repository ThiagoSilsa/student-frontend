import {
  addCivilDays,
  brasiliaCivilDate,
  brasiliaInstant,
  brasiliaWeekStart,
} from '#/shared/lib/brasilia-week.lib'
import { applyGrade } from '#/shared/lib/flashcard-review.lib'
import { mainTopicId } from '#/shared/lib/question-topics.lib'
import type { FlashcardSchedule } from '#/shared/lib/flashcard-review.lib'
import type {
  FlashcardGrade,
  FlashcardReview,
  MockExamAttempt,
  QuestionAnswer,
  QuizAnswer,
  StudentActivity,
  SummaryReview,
} from '#/shared/types/student-activity.types'
import type { MockExam, Question, StudyCatalog } from '#/shared/types/study-catalog.types'

import { demoUuid, randomInt, seededRandom } from '../demo-random.lib'
import type { SeededRandom } from '../demo-random.lib'

/*
  Histórico fictício do aluno demo (regras de cursos e recorte, §7.3; ADR 0002,
  decisão 6).

  Quatro semanas de estudo: as três anteriores inteiras e a atual até agora,
  com taxa de acerto diferente por disciplina, dias sem estudo, dois simulados
  entregues, quizzes, resumos revisados e parte do baralho de flashcards do
  curso ativo, revisada no ritmo da revisão espaçada. As datas saem do instante recebido
  (o relógio da demonstração), e não do dia do gerador: "a semana passada" é
  sempre a semana passada, e o caderno de erros semanal tem o que mostrar.

  Tudo é determinístico: o mesmo instante e o mesmo catálogo dão o mesmo
  histórico.
*/

/** Semanas anteriores inteiras, além da atual. */
const PAST_WEEKS = 3

/** Chance de um dia ficar sem estudo. */
const DAY_OFF_CHANCE = 0.2

/** Questões respondidas num dia de estudo. */
const ANSWERS_PER_DAY = { min: 8, max: 22 } as const

/** Taxa de acerto por disciplina, sorteada com semente nesta faixa. */
const ACCURACY_RANGE = { min: 0.45, max: 0.85 } as const

/** Ajuste da taxa de acerto pela dificuldade da questão. */
const DIFFICULTY_SHIFT = { easy: 0.15, medium: 0, hard: -0.15 } as const

/** Parte das respostas que vem de um caderno, e não da tela de Questões. */
const NOTEBOOK_SHARE = 0.15

/** Parte das questões de um simulado deixadas em branco. */
const BLANK_SHARE = 0.05

/** Parte dos itens de cada quiz que o aluno já respondeu. */
const QUIZ_ANSWERED_SHARE = 0.6

/** A cada quantos resumos um foi revisado. */
const SUMMARY_REVIEW_EVERY = 3

/** Quantos cards do baralho do curso ativo o aluno já estudou (regras de Flashcards, §7). */
const FLASHCARDS_STUDIED = 45

/**
 * A chance de cada botão numa revisão fabricada (regras de Flashcards, §5.6),
 * acumulada na ordem Errei, Difícil, Bom e Fácil: 20%, 15%, 50% e 15%.
 */
const FLASHCARD_GRADE_CHANCES: ReadonlyArray<readonly [FlashcardGrade, number]> = [
  ['again', 0.2],
  ['hard', 0.35],
  ['good', 0.85],
  ['easy', 1],
]

/**
 * Quantos passos em minutos seguidos o card faz numa noite (regras de
 * Flashcards, §3.12): depois disso, o aluno para, e o card fica vencido no
 * dia seguinte.
 */
const FLASHCARD_STEPS_PER_EVENING = 4

/** Em quantos dias, do começo do histórico, o aluno viu os cards pela primeira vez. */
const FLASHCARD_FIRST_DAYS = 10

/** O que o histórico precisa saber do aluno e do mundo. */
export interface DemoHistoryInput {
  catalog: StudyCatalog
  mockExams: MockExam[]
  /** Cursos do aluno, na ordem de matrícula; o primeiro é o ativo. */
  courseIds: string[]
  /** Instante de referência: o relógio da demonstração. */
  now: Date
}

/**
 * Monta o histórico fictício do aluno demo.
 *
 * @param input - Catálogo, simulados, cursos do aluno e o instante de referência.
 * @returns A atividade, em ordem cronológica em cada lista.
 */
export function buildDemoStudentHistory(input: DemoHistoryInput): StudentActivity {
  const { catalog, courseIds, now } = input
  const random = seededRandom('historico:aluno-demo')
  const pool = catalog.questions
    .filter((question) => question.courseIds.some((courseId) => courseIds.includes(courseId)))
    .sort((a, b) => a.code - b.code)
  const accuracy = accuracyByDiscipline(catalog)
  const disciplineOf = new Map(catalog.topics.map((topic) => [topic.id, topic.disciplineId]))
  const chanceOfCorrect = (question: Question): number =>
    clamp(
      (accuracy.get(disciplineOf.get(mainTopicId(question)) ?? '') ?? 0.6) +
        DIFFICULTY_SHIFT[question.difficulty],
    )

  const firstDay = addCivilDays(brasiliaCivilDate(brasiliaWeekStart(now)), -7 * PAST_WEEKS)
  const today = brasiliaCivilDate(now)
  const days: string[] = []
  for (let day = firstDay; day <= today; day = addCivilDays(day, 1)) days.push(day)

  const questionAnswers: QuestionAnswer[] = []
  for (const day of days) {
    if (random() < DAY_OFF_CHANCE) continue
    const count = randomInt(random, ANSWERS_PER_DAY.min, ANSWERS_PER_DAY.max)
    let minute = randomInt(random, 19 * 60, 21 * 60)
    for (let index = 0; index < count && pool.length > 0; index += 1) {
      const answeredAt = brasiliaInstant(day, minute)
      if (answeredAt > now) break
      const question = pool[Math.floor(random() * pool.length)]
      const correct = random() < chanceOfCorrect(question)
      questionAnswers.push({
        id: demoUuid(`resposta:${questionAnswers.length}`),
        questionId: question.id,
        choiceIndex: correct ? question.correctIndex : wrongChoice(question, random),
        correct,
        answeredAt: answeredAt.toISOString(),
        origin: random() < NOTEBOOK_SHARE ? 'notebook' : 'questions',
        // O histórico fabricado é de antes dos cadernos da demonstração.
        notebookId: null,
      })
      minute += randomInt(random, 1, 3)
    }
  }

  const questionById = new Map(catalog.questions.map((question) => [question.id, question]))
  const mockExamAttempts = buildMockExamAttempts(input, random, questionById, chanceOfCorrect)
  for (const attempt of mockExamAttempts) {
    for (const answer of attempt.answers) {
      // Questão em branco não entra no histórico (PRODUTO, §7, simulado).
      if (answer.choiceIndex === null) continue
      const question = questionById.get(answer.questionId)
      if (!question) continue
      questionAnswers.push({
        id: demoUuid(`resposta-simulado:${attempt.id}:${answer.questionId}`),
        questionId: answer.questionId,
        choiceIndex: answer.choiceIndex,
        correct: answer.choiceIndex === question.correctIndex,
        answeredAt: attempt.finishedAt,
        origin: 'mock_exam',
        notebookId: null,
      })
    }
  }
  questionAnswers.sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))

  return {
    questionAnswers,
    mockExamAttempts,
    quizAnswers: buildQuizAnswers(catalog, courseIds, days, now, random),
    summaryReviews: buildSummaryReviews(catalog, courseIds, days, now, random),
    flashcardReviews: buildFlashcardReviews(catalog, courseIds, days, random),
  }
}

function clamp(value: number): number {
  return Math.min(0.97, Math.max(0.05, value))
}

/** Taxa de acerto de cada disciplina, estável por id. */
function accuracyByDiscipline(catalog: StudyCatalog): Map<string, number> {
  return new Map(
    catalog.disciplines.map((discipline) => {
      const random = seededRandom(`acerto:${discipline.id}`)
      return [
        discipline.id,
        ACCURACY_RANGE.min + random() * (ACCURACY_RANGE.max - ACCURACY_RANGE.min),
      ]
    }),
  )
}

/** Uma alternativa errada da questão. */
function wrongChoice(question: Question, random: SeededRandom): number {
  const offset = 1 + Math.floor(random() * (question.alternatives.length - 1))
  return (question.correctIndex + offset) % question.alternatives.length
}

/**
 * Dois simulados entregues: o primeiro do curso ativo há duas semanas e o
 * primeiro do segundo curso na semana passada, ambos num sábado à tarde.
 */
function buildMockExamAttempts(
  input: DemoHistoryInput,
  random: SeededRandom,
  questionById: Map<string, Question>,
  chanceOfCorrect: (question: Question) => number,
): MockExamAttempt[] {
  const weekStart = brasiliaCivilDate(brasiliaWeekStart(input.now))
  const plans = input.courseIds.slice(0, 2).map((courseId, index) => ({
    exam: input.mockExams.find((exam) => exam.courseId === courseId),
    // Sábado da semana: segunda + 5 dias.
    day: addCivilDays(weekStart, -7 * (2 - index) + 5),
  }))

  return plans.flatMap(({ exam, day }) => {
    if (!exam) return []
    const started = brasiliaInstant(day, 14 * 60)
    const finished = new Date(started.getTime() + exam.durationMinutes * 0.8 * 60_000)
    let correctCount = 0
    const answers = exam.questionIds.map((questionId) => {
      const question = questionById.get(questionId)
      if (!question || random() < BLANK_SHARE) return { questionId, choiceIndex: null }
      const correct = random() < chanceOfCorrect(question)
      if (correct) correctCount += 1
      return {
        questionId,
        choiceIndex: correct ? question.correctIndex : wrongChoice(question, random),
      }
    })
    return [
      {
        id: demoUuid(`tentativa:${exam.id}`),
        mockExamId: exam.id,
        courseId: exam.courseId,
        startedAt: started.toISOString(),
        finishedAt: finished.toISOString(),
        answers,
        correctCount,
        timedOut: false,
      },
    ]
  })
}

/** Respostas de quiz: parte dos itens de cada quiz dos cursos do aluno. */
function buildQuizAnswers(
  catalog: StudyCatalog,
  courseIds: string[],
  days: string[],
  now: Date,
  random: SeededRandom,
): QuizAnswer[] {
  const answers: QuizAnswer[] = []
  const quizzes = catalog.quizzes.filter((quiz) =>
    quiz.courseIds.some((courseId) => courseIds.includes(courseId)),
  )
  for (const quiz of quizzes) {
    // Os dois tipos de quiz, no mesmo formato: o item, a resposta certa e as opções.
    const entries =
      quiz.kind === 'classify'
        ? quiz.items.map((item) => ({
            id: item.id,
            answer: item.answer,
            options: quiz.lists.map((list) => list.key),
          }))
        : quiz.items.map((item) => ({ id: item.id, answer: item.answer, options: item.options }))
    const answered = entries.slice(0, Math.ceil(entries.length * QUIZ_ANSWERED_SHARE))
    answered.forEach((entry, index) => {
      const day = days[Math.floor((index / answered.length) * days.length)]
      const answeredAt = brasiliaInstant(day, 12 * 60 + index)
      if (answeredAt > now) return
      const wrong = entry.options.filter((option) => option !== entry.answer)
      const correct = wrong.length === 0 || random() < 0.7
      answers.push({
        id: demoUuid(`quiz:${quiz.id}:${entry.id}`),
        quizId: quiz.id,
        itemId: entry.id,
        answer: correct ? entry.answer : wrong[Math.floor(random() * wrong.length)],
        correct,
        answeredAt: answeredAt.toISOString(),
      })
    })
  }
  return answers.sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))
}

/** Resumos revisados: um a cada poucos, dos cursos do aluno. */
function buildSummaryReviews(
  catalog: StudyCatalog,
  courseIds: string[],
  days: string[],
  now: Date,
  random: SeededRandom,
): SummaryReview[] {
  return catalog.summaries
    .filter((summary) => summary.courseIds.some((courseId) => courseIds.includes(courseId)))
    .filter((_, index) => index % SUMMARY_REVIEW_EVERY === 0)
    .map((summary) => ({
      summaryId: summary.id,
      reviewedAt: brasiliaInstant(days[Math.floor(random() * days.length)], 18 * 60),
    }))
    .filter((review) => review.reviewedAt <= now)
    .map((review) => ({ ...review, reviewedAt: review.reviewedAt.toISOString(), reviewed: true }))
    .sort((a, b) => a.reviewedAt.localeCompare(b.reviewedAt))
}

/**
 * Revisões de flashcards (regras de Flashcards, §7): os primeiros cards do
 * baralho do curso ativo, vistos pela primeira vez nos primeiros dias do
 * histórico e revistos no dia em que voltam (§3.6), com os quatro botões na
 * regra dos passos em minutos (§3.9 e §3.12; D50): o card errado volta 15
 * minutos depois na mesma noite, e o Difícil em aprendizado, 25, até sair do
 * aprendizado ou até o quarto passo seguido; o card que fica em aprendizado é
 * revisto no dia seguinte. Até ontem: hoje fica sem revisão, e o lote do dia
 * começa inteiro.
 */
function buildFlashcardReviews(
  catalog: StudyCatalog,
  courseIds: string[],
  days: string[],
  random: SeededRandom,
): FlashcardReview[] {
  const today = days[days.length - 1]
  const deck = catalog.flashcards
    .filter((card) => card.courseIds.includes(courseIds[0] ?? ''))
    .slice(0, FLASHCARDS_STUDIED)
  const reviews: FlashcardReview[] = []
  deck.forEach((card, index) => {
    let day = days[Math.floor((index / deck.length) * FLASHCARD_FIRST_DAYS)] ?? today
    let schedule: FlashcardSchedule | undefined
    while (day < today) {
      let at = brasiliaInstant(day, 20 * 60 + (index % 60))
      for (let step = 0; ; step += 1) {
        const roll = random()
        const grade = FLASHCARD_GRADE_CHANCES.find(([, upTo]) => roll < upTo)?.[0] ?? 'good'
        reviews.push({
          id: demoUuid(
            step === 0 ? `flashcard:${card.id}:${day}` : `flashcard:${card.id}:${day}:${step}`,
          ),
          flashcardId: card.id,
          knew: grade !== 'again',
          grade,
          learningSteps: true,
          reviewedAt: at.toISOString(),
        })
        schedule = applyGrade(schedule, grade)
        if (schedule.stepMinutes === null || step + 1 >= FLASHCARD_STEPS_PER_EVENING) break
        at = new Date(at.getTime() + schedule.stepMinutes * 60_000)
      }
      // O card que ainda volta em minutos é revisto no dia seguinte.
      day = addCivilDays(day, schedule.stepMinutes === null ? schedule.intervalDays : 1)
    }
  })
  return reviews.sort((a, b) => a.reviewedAt.localeCompare(b.reviewedAt))
}
