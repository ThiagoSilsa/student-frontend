// Lib
import { addCivilDays, brasiliaCivilDate, brasiliaWeekKey } from '#/shared/lib/brasilia-week.lib'
import { buildWeeklyErrorNotebook, currentWeekErrors } from '#/shared/lib/weekly-error-notebook.lib'
import { buildDailyBatch } from '#/shared/lib/flashcard-review.lib'
import { positionAmong, weeklyScoreOf } from '#/shared/lib/weekly-ranking.lib'
import { mainTopicId } from '#/shared/lib/question-topics.lib'

// Constants
import { DEFAULT_STUDENT_PREFERENCES } from '#/shared/constants/student-preferences.constant'

// Constants
import { STREAK_WINDOW_DAYS } from '../constants/home.constants'

// Types
import type { WeeklyScore } from '#/shared/types/community.types'
import type { StudentPreferences } from '#/shared/schemas/student-preferences.schema'
import type { QuestionAnswer, StudentActivity } from '#/shared/types/student-activity.types'
import type { MockExam, StudyCatalog } from '#/shared/types/study-catalog.types'
import type { HomeNextMockExam, HomeSummary } from '../types/home.types'

/*
  O Início da demonstração (regras do Início), calculado da atividade do
  aluno demo, do catálogo e do placar da turma fictícia, no relógio da
  demonstração. Funções puras: a rota de mock só junta as peças.
*/

/** A meta de questões por dia antes de o aluno ajustar (§3.1). */
export const DAILY_GOAL_TARGET = DEFAULT_STUDENT_PREFERENCES.dailyGoal

/**
 * Quantas questões o aluno respondeu num dia de Brasília, de qualquer origem (§3.1).
 *
 * @param answers - As respostas do aluno.
 * @param civilDate - O dia, `AAAA-MM-DD`.
 * @returns O número de respostas.
 */
export function countAnsweredOn(answers: readonly QuestionAnswer[], civilDate: string): number {
  return answers.filter((answer) => brasiliaCivilDate(new Date(answer.answeredAt)) === civilDate)
    .length
}

/**
 * Os dias seguidos com resposta que terminam num dia; 0 se o dia não teve resposta.
 *
 * @param days - Os dias com resposta.
 * @param end - O dia em que a contagem termina.
 * @returns Os dias seguidos.
 */
function runEndingOn(days: ReadonlySet<string>, end: string): number {
  let cursor = end
  let count = 0
  while (days.has(cursor)) {
    count += 1
    cursor = addCivilDays(cursor, -1)
  }
  return count
}

/**
 * A sequência de dias com ao menos uma resposta, até hoje (§3.2), e os
 * últimos 7 dias (§3.3). Sem resposta hoje, a sequência conta até ontem: o
 * dia ainda não acabou.
 *
 * @param answers - As respostas do aluno.
 * @param today - Hoje em Brasília.
 * @returns Os dias seguidos, se o aluno já respondeu hoje e os últimos 7 dias,
 * do mais antigo a hoje, cada um com os dias seguidos até ele.
 */
export function computeStreak(
  answers: readonly QuestionAnswer[],
  today: string,
): HomeSummary['streak'] {
  const days = new Set(answers.map((answer) => brasiliaCivilDate(new Date(answer.answeredAt))))
  const studiedToday = days.has(today)
  const lastDays = Array.from({ length: STREAK_WINDOW_DAYS }, (_, index) => {
    const date = addCivilDays(today, index - (STREAK_WINDOW_DAYS - 1))
    return { date, days: runEndingOn(days, date) }
  })
  return {
    days: runEndingOn(days, studiedToday ? today : addCivilDays(today, -1)),
    studiedToday,
    lastDays,
  }
}

/**
 * A última questão do curso respondida em Questões ou num caderno (§4).
 *
 * @param catalog - Catálogo.
 * @param answers - As respostas do aluno.
 * @param courseId - Curso ativo.
 * @returns O assunto e quando foi, ou `null`.
 */
export function findContinueStudying(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
  courseId: string,
): HomeSummary['continueStudying'] {
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const latest = answers
    .filter((answer) => answer.origin !== 'mock_exam')
    .filter((answer) => questions.get(answer.questionId)?.courseIds.includes(courseId))
    .reduce<QuestionAnswer | null>(
      (last, answer) => (!last || answer.answeredAt > last.answeredAt ? answer : last),
      null,
    )
  if (!latest) return null

  const question = questions.get(latest.questionId)
  // Com vários assuntos, vale o principal (§4; cursos e recorte, §4.4).
  const topic = question && catalog.topics.find((item) => item.id === mainTopicId(question))
  const discipline = catalog.disciplines.find((item) => item.id === topic?.disciplineId)
  if (!topic || !discipline) return null

  return {
    topicId: topic.id,
    topicName: topic.name,
    disciplineName: discipline.name,
    answeredAt: latest.answeredAt,
  }
}

/**
 * O caderno de erros da semana passada e os erros da semana em andamento
 * (§6). As contas são as da tarefa do caderno semanal (regras de Cadernos,
 * §5), as mesmas da página de Cadernos. O Início usa o relógio ancorado no
 * carregamento: se a sessão atravessar a segunda 0h, o card fica na semana do
 * carregamento até a página recarregar.
 *
 * @param answers - As respostas do aluno.
 * @param now - O instante de referência.
 * @returns As datas da semana passada e as contagens.
 */
export function buildErrorNotebook(
  answers: readonly QuestionAnswer[],
  now: Date,
): HomeSummary['errorNotebook'] {
  const lastWeekStartDate = addCivilDays(brasiliaWeekKey(now), -7)
  return {
    lastWeekStart: lastWeekStartDate,
    lastWeekEnd: addCivilDays(lastWeekStartDate, 6),
    lastWeekQuestions:
      buildWeeklyErrorNotebook(answers, lastWeekStartDate)?.questionIds.length ?? 0,
    currentWeekQuestions: currentWeekErrors(answers, now).wrongQuestions,
  }
}

/**
 * A posição do aluno no ranking parcial da semana (§7), pelas regras de
 * Ranking (§3): acertos, com desempate pela taxa de acerto; empate nos dois
 * divide a posição.
 *
 * @param crowd - O placar dos outros alunos do curso.
 * @param mine - O placar do aluno.
 * @returns A posição, o total e quantos acertos faltam para subir.
 */
export function rankStudent(
  crowd: readonly Pick<WeeklyScore, 'correct' | 'answered'>[],
  mine: { correct: number; answered: number },
): HomeSummary['ranking'] {
  const { position, total, gapToNext } = positionAmong(crowd, mine)
  return { position, total, correct: mine.correct, answered: mine.answered, gapToNext }
}

/**
 * O placar do aluno na semana em andamento, nas questões do curso (§7; regras
 * de Ranking, §3.1).
 *
 * @param catalog - Catálogo.
 * @param answers - As respostas do aluno.
 * @param courseId - Curso ativo.
 * @param now - O instante de referência.
 * @returns Acertos e respostas.
 */
export function studentWeeklyScore(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
  courseId: string,
  now: Date,
): { correct: number; answered: number } {
  return weeklyScoreOf({
    answers,
    courseQuestionIds: new Set(
      catalog.questions
        .filter((question) => question.courseIds.includes(courseId))
        .map((question) => question.id),
    ),
    weekStart: brasiliaWeekKey(now),
    until: now,
  })
}

/**
 * O próximo simulado do curso que o aluno não fez; feitos todos, a nota do
 * último entregue (§8).
 *
 * @param mockExams - Os simulados da demonstração.
 * @param activity - A atividade do aluno.
 * @param courseId - Curso ativo.
 * @returns O próximo simulado, a última nota ou nada.
 */
export function findNextMockExam(
  mockExams: readonly MockExam[],
  activity: Pick<StudentActivity, 'mockExamAttempts'>,
  courseId: string,
): HomeNextMockExam {
  const exams = mockExams.filter((exam) => exam.courseId === courseId)
  if (exams.length === 0) return { status: 'none' }

  const done = new Set(activity.mockExamAttempts.map((attempt) => attempt.mockExamId))
  const pending = exams.find((exam) => !done.has(exam.id))
  if (pending) {
    return {
      status: 'pending',
      id: pending.id,
      name: pending.name,
      questionCount: pending.questionIds.length,
      durationMinutes: pending.durationMinutes,
    }
  }

  const examIds = new Set(exams.map((exam) => exam.id))
  const last = activity.mockExamAttempts
    .filter((attempt) => examIds.has(attempt.mockExamId))
    .reduce((latest, attempt) => (attempt.finishedAt > latest.finishedAt ? attempt : latest))
  const exam = exams.find((item) => item.id === last.mockExamId)
  return {
    status: 'all-done',
    name: exam?.name ?? '',
    correct: last.correctCount,
    total: Math.max(1, last.answers.length),
    finishedAt: last.finishedAt,
  }
}

/** O que o Início precisa para ser montado. */
export interface HomeSummaryInput {
  catalog: StudyCatalog
  mockExams: readonly MockExam[]
  activity: StudentActivity
  /** O placar dos outros alunos do curso na semana em andamento, em `rankingNow`. */
  crowdScores: readonly WeeklyScore[]
  courseId: string
  now: Date
  /**
   * O instante real, para o lote de Flashcards: as revisões são gravadas no
   * relógio real, e o lote do Início tem de contar o mesmo dia que a página de
   * Flashcards. Sem ele, vale `now`.
   */
  flashcardsNow?: Date
  /**
   * O instante real, para a parcial do ranking (§7.1): a mesma conta da página
   * de Ranking, que inclui as respostas dadas depois do carregamento. Sem ele,
   * vale `now`.
   */
  rankingNow?: Date
  /** A meta do dia e o lote de flashcards do aluno (ADR 0006, decisão 1). */
  preferences?: StudentPreferences
}

/**
 * Monta o Início inteiro (regras do Início, §3 a §8).
 *
 * @param input - Catálogo, simulados, atividade, placar, curso e instante.
 * @returns O Início.
 */
export function buildHomeSummary(input: HomeSummaryInput): HomeSummary {
  const {
    catalog,
    activity,
    courseId,
    now,
    flashcardsNow = now,
    rankingNow = now,
    preferences = DEFAULT_STUDENT_PREFERENCES,
  } = input
  const answers = activity.questionAnswers
  const today = brasiliaCivilDate(now)
  const deck = catalog.flashcards
    .filter((card) => card.courseIds.includes(courseId))
    .map((card) => card.id)
  // §5.1: o que falta do lote, pela revisão espaçada de Flashcards.
  const batch = buildDailyBatch({
    deck,
    reviews: activity.flashcardReviews,
    now: flashcardsNow,
    perDay: preferences.flashcardsPerDay,
  })

  return {
    courseId,
    today,
    dailyGoal: { target: preferences.dailyGoal, answeredToday: countAnsweredOn(answers, today) },
    streak: computeStreak(answers, today),
    continueStudying: findContinueStudying(catalog, answers, courseId),
    flashcards: {
      dueToday: batch.cardIds.length,
      reviewToday: batch.dueCount,
      newToday: batch.newCount,
      reviewedToday: batch.reviewedToday,
      returningCount: batch.returningCount,
      nextReturnAt: batch.nextReturnAt,
      deckSize: deck.length,
    },
    errorNotebook: buildErrorNotebook(answers, now),
    ranking: rankStudent(
      input.crowdScores,
      studentWeeklyScore(catalog, answers, courseId, rankingNow),
    ),
    nextMockExam: findNextMockExam(input.mockExams, activity, courseId),
  }
}
