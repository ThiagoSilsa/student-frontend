// Lib
import { addCivilDays, brasiliaCivilDate, brasiliaWeekKey } from '#/shared/lib/brasilia-week.lib'
import { buildWeeklyErrorNotebook, currentWeekErrors } from '#/shared/lib/weekly-error-notebook.lib'
import { buildDailyBatch } from '#/shared/lib/flashcard-review.lib'
import { positionAmong, weeklyScoreOf } from '#/shared/lib/weekly-ranking.lib'
import { mainTopicId } from '#/shared/lib/question-topics.lib'
import { buildDisciplineScheme } from '#/shared/lib/course-syllabus.lib'

// Mocks
import { isInScope } from '#/shared/mocks/demo-world'

// Constants
import { DEFAULT_STUDENT_PREFERENCES } from '#/shared/constants/student-preferences.constant'
import { WEEK_DAYS } from '../constants/home.constants'

// Types
import type { WeeklyScore } from '#/shared/types/community.types'
import type { StudentPreferences } from '#/shared/schemas/student-preferences.schema'
import type { QuestionAnswer, StudentActivity } from '#/shared/types/student-activity.types'
import type { Course, MockExam, StudyCatalog } from '#/shared/types/study-catalog.types'
import type { HomeCourse, HomeNextMockExam, HomeSummary } from '../types/home.types'

/*
  O Início da demonstração (regras do Início), calculado da atividade do
  aluno demo, do catálogo e do placar da turma fictícia, no relógio real
  (§9.1, decisão D56 do plano). Funções puras: a rota de mock só junta as
  peças.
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
 * A sequência de dias com ao menos uma resposta, até hoje (§3.2), que o card
 * "Seu ritmo" mostra em texto (§3.6). Sem resposta hoje, a sequência conta até
 * ontem: o dia ainda não acabou.
 *
 * @param answers - As respostas do aluno.
 * @param today - Hoje em Brasília.
 * @returns Os dias seguidos e se o aluno já respondeu hoje.
 */
export function computeStreak(
  answers: readonly QuestionAnswer[],
  today: string,
): HomeSummary['streak'] {
  const days = new Set(answers.map((answer) => brasiliaCivilDate(new Date(answer.answeredAt))))
  const studiedToday = days.has(today)
  return {
    days: runEndingOn(days, studiedToday ? today : addCivilDays(today, -1)),
    studiedToday,
  }
}

/**
 * O ritmo da semana (§3.4 e §3.5): os acertos de hoje e a semana corrente, de
 * segunda a domingo de Brasília, com as respostas e os acertos de cada dia, de
 * qualquer curso e de qualquer origem (§3.1). Os dias que ainda não chegaram
 * vêm zerados; a tela os mostra vazios.
 *
 * @param answers - As respostas do aluno.
 * @param now - O instante real.
 * @returns Os acertos de hoje e os 7 dias, de segunda a domingo.
 */
export function buildRhythm(answers: readonly QuestionAnswer[], now: Date): HomeSummary['rhythm'] {
  const weekStart = brasiliaWeekKey(now)
  const week = Array.from({ length: WEEK_DAYS }, (_, index) => ({
    date: addCivilDays(weekStart, index),
    answered: 0,
    correct: 0,
  }))
  const byDate = new Map(week.map((day) => [day.date, day]))
  for (const answer of answers) {
    const day = byDate.get(brasiliaCivilDate(new Date(answer.answeredAt)))
    if (!day) continue
    day.answered += 1
    if (answer.correct) day.correct += 1
  }
  return { correctToday: byDate.get(brasiliaCivilDate(now))?.correct ?? 0, week }
}

/**
 * O curso no Início (§2.3): os dados do concurso e o tamanho do recorte. As
 * disciplinas são as seções do edital que cobram algum assunto, e os assuntos,
 * os que o edital cobra
 * (§2.12; cursos e recorte, §5.18).
 *
 * @param course - O curso ativo.
 * @returns O curso do Início.
 */
export function buildHomeCourse(course: Course): HomeCourse {
  const topicIds = new Set(
    course.syllabus.flatMap((section) => section.topics.map((topic) => topic.topicId)),
  )
  return {
    id: course.id,
    kind: course.kind,
    name: course.name,
    shortName: course.shortName,
    position: course.position,
    organization: course.organization,
    board: course.board,
    notice: course.notice,
    vacancies: course.vacancies,
    salaryCents: course.salaryCents,
    examDate: course.examDate,
    examPostponed: course.examPostponed,
    schedule: course.schedule,
    // A seção sem assunto não aparece em tela nenhuma, e não conta.
    disciplineCount: course.syllabus.filter((section) => section.topics.length > 0).length,
    topicCount: topicIds.size,
  }
}

/**
 * A última questão respondida em Questões ou num caderno (§4.1): entre as do
 * curso ativo, ou entre todas sem curso (§4.2). `hasLearn` diz se o assunto
 * tem resumo ou mapa no curso, para o botão "Estudar" abrir Aprendizado nele;
 * sem curso, o Aprendizado pede um, e `hasLearn` é falso (§2.11, D65).
 *
 * @param catalog - Catálogo.
 * @param answers - As respostas do aluno.
 * @param courseId - Curso ativo, ou `null` sem curso.
 * @returns O assunto e quando foi, ou `null`.
 */
export function findContinueStudying(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
  courseId: string | null,
): HomeSummary['continueStudying'] {
  const inScope = (courseIds: readonly string[]) => isInScope({ courseIds }, courseId)
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const latest = answers
    .filter((answer) => answer.origin !== 'mock_exam')
    .filter((answer) => {
      const question = questions.get(answer.questionId)
      return question !== undefined && inScope(question.courseIds)
    })
    .reduce<QuestionAnswer | null>(
      (last, answer) => (!last || answer.answeredAt > last.answeredAt ? answer : last),
      null,
    )
  if (!latest) return null

  const question = questions.get(latest.questionId)
  // Com vários assuntos, vale o principal (§4; cursos e recorte, §4.4).
  const topic = question && catalog.topics.find((item) => item.id === mainTopicId(question))
  // §2.12: com curso, a disciplina do edital.
  const discipline = topic ? buildDisciplineScheme(catalog, courseId).disciplineOf(topic.id) : null
  if (!topic || !discipline) return null

  return {
    topicId: topic.id,
    topicName: topic.name,
    disciplineName: discipline.name,
    answeredAt: latest.answeredAt,
    hasLearn:
      courseId !== null &&
      [...catalog.summaries, ...catalog.mindMaps].some(
        (item) => item.topicId === topic.id && inScope(item.courseIds),
      ),
  }
}

/**
 * O caderno de erros da semana passada e os erros da semana em andamento
 * (§6). As contas são as da tarefa do caderno semanal (regras de Cadernos,
 * §5), as mesmas da página de Cadernos, no relógio real (§9.1). Na segunda
 * 0h, a tela pede o Início de novo (§9.3).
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
): NonNullable<HomeSummary['ranking']> {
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
  /** O placar dos outros alunos do curso na semana de `now`; vazio sem curso. */
  crowdScores: readonly WeeklyScore[]
  /** O curso ativo, ou `null` sem curso (§2.6). */
  courseId: string | null
  /**
   * O instante real (§9.1, D56): tudo no Início conta por ele, como
   * Flashcards, Desempenho e Ranking.
   */
  now: Date
  /** A meta do dia e o lote de flashcards do aluno (ADR 0006, decisão 1). */
  preferences?: StudentPreferences
}

/**
 * Monta o Início inteiro (regras do Início, §2 a §8). Sem curso, as partes
 * do curso vêm nulas, também os flashcards do dia (§2.6 e §2.11, D65).
 *
 * @param input - Catálogo, simulados, atividade, placar, curso e instante.
 * @returns O Início.
 */
export function buildHomeSummary(input: HomeSummaryInput): HomeSummary {
  const { catalog, activity, courseId, now, preferences = DEFAULT_STUDENT_PREFERENCES } = input
  const answers = activity.questionAnswers
  const today = brasiliaCivilDate(now)
  const course =
    courseId === null ? undefined : catalog.courses.find((item) => item.id === courseId)

  return {
    courseId: course?.id ?? null,
    today,
    dailyGoal: { target: preferences.dailyGoal, answeredToday: countAnsweredOn(answers, today) },
    rhythm: buildRhythm(answers, now),
    streak: computeStreak(answers, today),
    course: course ? buildHomeCourse(course) : null,
    continueStudying: findContinueStudying(catalog, answers, course?.id ?? null),
    flashcards: course ? buildFlashcards(catalog, activity, course.id, now, preferences) : null,
    errorNotebook: buildErrorNotebook(answers, now),
    ranking: course
      ? rankStudent(input.crowdScores, studentWeeklyScore(catalog, answers, course.id, now))
      : null,
    nextMockExam: course ? findNextMockExam(input.mockExams, activity, course.id) : null,
  }
}

/**
 * Os flashcards do dia do baralho do curso (§5), pela revisão espaçada de
 * Flashcards.
 *
 * @param catalog - Catálogo.
 * @param activity - A atividade do aluno.
 * @param courseId - Curso ativo.
 * @param now - O instante real.
 * @param preferences - O lote de cards novos por dia.
 * @returns O lote do dia e o tamanho do baralho.
 */
function buildFlashcards(
  catalog: StudyCatalog,
  activity: StudentActivity,
  courseId: string,
  now: Date,
  preferences: StudentPreferences,
): NonNullable<HomeSummary['flashcards']> {
  const deck = catalog.flashcards.filter((card) => isInScope(card, courseId)).map((card) => card.id)
  // §5.1: o que falta do lote, pela revisão espaçada de Flashcards.
  const batch = buildDailyBatch({
    deck,
    reviews: activity.flashcardReviews,
    now,
    perDay: preferences.flashcardsPerDay,
  })
  return {
    dueToday: batch.cardIds.length,
    reviewToday: batch.dueCount,
    newToday: batch.newCount,
    reviewedToday: batch.reviewedToday,
    returningCount: batch.returningCount,
    nextReturnAt: batch.nextReturnAt,
    deckSize: deck.length,
  }
}
