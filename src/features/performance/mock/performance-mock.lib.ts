// Lib
import { addCivilDays, brasiliaCivilDate, brasiliaWeekKey } from '#/shared/lib/brasilia-week.lib'
import { richTextToPlain } from '#/shared/components/rich-text/lib/rich-text.lib'
import { indexTopics, mainTopicId, questionDisciplineIds } from '#/shared/lib/question-topics.lib'
import { classPercentile } from '../lib/class-percentile.lib'
import { isInScope } from '#/shared/mocks/demo-world'

// Constants
import {
  EVOLUTION_DAYS,
  EVOLUTION_WEEKS,
  MOST_MISSED_HISTORY_LIMIT,
  MOST_MISSED_LIMIT,
  STATEMENT_PREVIEW_LENGTH,
} from '../constants/performance.constants'

// Types
import type {
  MockExamAttempt,
  QuestionAnswer,
  QuizAnswer,
  StudentActivity,
  SummaryReview,
} from '#/shared/types/student-activity.types'
import type { MockExam, Question, StudyCatalog } from '#/shared/types/study-catalog.types'
import type { CrowdLine, CrowdTopicLines } from '#/shared/mocks/demo-world'
import type { ResolvedSubjectPeriod } from '../lib/subject-period.lib'
import type {
  MockExamHistoryItem,
  MostMissedQuestion,
  Performance,
  PerformanceDiscipline,
  PerformancePeriod,
  PerformanceSubjects,
  QuizHistoryItem,
  RateLine,
} from '../types/performance.types'

/** Uma linha de assunto só com os números (§4.2). */
export type TopicLine = RateLine & { id: string; name: string }

/** Uma linha de disciplina só com os números, com os assuntos dentro (§4.1). */
export type DisciplineLine = TopicLine & { topics: TopicLine[] }

/*
  O Desempenho, agregado no servidor (regras de Desempenho; ADR 0002, adendo
  do Desempenho). Funções puras sobre a atividade inteira do aluno e o
  catálogo: a rota de mock só junta as peças. É a especificação do cálculo
  no `student-backend`.
*/

/** O marcador de figura no começo do enunciado: some na prévia (§6.2). */
const FIGURE_PLACEHOLDER = '[…]'

/** Uma linha vazia, para somar. */
function emptyLine(): RateLine {
  return { answered: 0, correct: 0, questions: 0, pendingErrors: 0 }
}

/**
 * As respostas de cada questão, da mais antiga à mais recente. No mesmo
 * instante (as de um simulado entregue), vale a ordem da lista.
 *
 * @param answers - As respostas do aluno.
 * @returns As respostas por questão.
 */
export function answersByQuestion(
  answers: readonly QuestionAnswer[],
): Map<string, QuestionAnswer[]> {
  const byQuestion = new Map<string, QuestionAnswer[]>()
  answers
    .map((answer, index) => ({ answer, index }))
    .sort((a, b) => a.answer.answeredAt.localeCompare(b.answer.answeredAt) || a.index - b.index)
    .forEach(({ answer }) => {
      const list = byQuestion.get(answer.questionId) ?? []
      list.push(answer)
      byQuestion.set(answer.questionId, list)
    })
  return byQuestion
}

/** Soma as respostas de uma questão numa linha (§4.2). */
function addQuestion(line: RateLine, answers: readonly QuestionAnswer[]): void {
  line.answered += answers.length
  line.correct += answers.filter((answer) => answer.correct).length
  line.questions += 1
  if (!answers[answers.length - 1].correct) line.pendingErrors += 1
}

/**
 * Por disciplina e assunto (§4.1 e §4.2): só o que tem resposta, na ordem da
 * classificação global (§2.2). Resposta a questão que saiu do catálogo não
 * entra. A questão em vários assuntos conta em cada um deles, e uma vez só em
 * cada disciplina (§4.5): a linha da disciplina nunca soma a mesma resposta
 * duas vezes.
 *
 * @param catalog - O catálogo.
 * @param answers - As respostas do aluno.
 * @returns As disciplinas, com os assuntos dentro.
 */
export function buildDisciplineLines(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
): DisciplineLine[] {
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const topics = indexTopics(catalog.topics)
  const disciplineLines = new Map<string, RateLine>()
  const topicLines = new Map<string, RateLine>()
  /** Soma a questão na linha da chave, criando a linha. */
  const add = (lines: Map<string, RateLine>, key: string, list: readonly QuestionAnswer[]) => {
    const line = lines.get(key) ?? emptyLine()
    addQuestion(line, list)
    lines.set(key, line)
  }

  for (const [questionId, list] of answersByQuestion(answers)) {
    const question = questions.get(questionId)
    if (!question) continue
    for (const topicId of question.topicIds) {
      if (topics.has(topicId)) add(topicLines, topicId, list)
    }
    // As disciplinas já vêm sem repetição: dois assuntos de Português, uma linha só.
    for (const disciplineId of questionDisciplineIds(question, topics)) {
      add(disciplineLines, disciplineId, list)
    }
  }

  return [...catalog.disciplines]
    .sort((a, b) => a.order - b.order)
    .flatMap((discipline) => {
      const line = disciplineLines.get(discipline.id)
      if (!line) return []
      const disciplineTopics = catalog.topics
        .filter((topic) => topic.disciplineId === discipline.id && topicLines.has(topic.id))
        .sort((a, b) => a.order - b.order)
        .map((topic) => ({
          id: topic.id,
          name: topic.name,
          ...(topicLines.get(topic.id) ?? emptyLine()),
        }))
      return [{ id: discipline.id, name: discipline.name, ...line, topics: disciplineTopics }]
    })
}

/**
 * A evolução (§5.1): os últimos dias até hoje e as últimas semanas até a em
 * andamento, com zero onde não houve resposta, do mais antigo ao mais recente.
 *
 * @param answers - As respostas do aluno.
 * @param now - O instante de referência (relógio real, §2.3).
 * @returns As séries por dia e por semana.
 */
export function buildEvolution(
  answers: readonly QuestionAnswer[],
  now: Date,
): Performance['evolution'] {
  const today = brasiliaCivilDate(now)
  const currentWeek = brasiliaWeekKey(now)
  const days = new Map<string, PerformancePeriod>()
  const weeks = new Map<string, PerformancePeriod>()
  for (let index = EVOLUTION_DAYS - 1; index >= 0; index -= 1) {
    const start = addCivilDays(today, -index)
    days.set(start, { start, answered: 0, correct: 0 })
  }
  for (let index = EVOLUTION_WEEKS - 1; index >= 0; index -= 1) {
    const start = addCivilDays(currentWeek, -7 * index)
    weeks.set(start, { start, answered: 0, correct: 0 })
  }
  for (const answer of answers) {
    const at = new Date(answer.answeredAt)
    if (at.getTime() > now.getTime()) continue
    for (const period of [days.get(brasiliaCivilDate(at)), weeks.get(brasiliaWeekKey(at))]) {
      if (!period) continue
      period.answered += 1
      if (answer.correct) period.correct += 1
    }
  }
  return { days: [...days.values()], weeks: [...weeks.values()] }
}

/** O começo do enunciado, em texto corrido (§6.2). */
export function statementPreview(statement: string): string {
  const plain = richTextToPlain(statement, FIGURE_PLACEHOLDER).replace(/\s+/g, ' ').trim()
  if (plain.length <= STATEMENT_PREVIEW_LENGTH) return plain
  return `${plain.slice(0, STATEMENT_PREVIEW_LENGTH).trimEnd()}…`
}

/**
 * As questões que o aluno mais erra (§6.1 e §6.2): mais erros primeiro;
 * no empate, a errada por último. Questão nunca errada não entra.
 *
 * @param catalog - O catálogo.
 * @param answers - As respostas do aluno.
 * @returns Até 10 questões, com as tentativas da mais recente à mais antiga.
 */
export function buildMostMissed(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
): MostMissedQuestion[] {
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  const disciplines = new Map(catalog.disciplines.map((discipline) => [discipline.id, discipline]))

  const candidates = [...answersByQuestion(answers)].flatMap(([questionId, list]) => {
    const question = questions.get(questionId)
    const wrong = list.filter((answer) => !answer.correct)
    if (!question || wrong.length === 0) return []
    return [
      { question, list, wrong: wrong.length, lastWrongAt: wrong[wrong.length - 1].answeredAt },
    ]
  })

  return candidates
    .sort((a, b) => b.wrong - a.wrong || b.lastWrongAt.localeCompare(a.lastWrongAt))
    .slice(0, MOST_MISSED_LIMIT)
    .map(({ question, list, wrong }) => toMostMissed(question, list, wrong, topics, disciplines))
}

function toMostMissed(
  question: Question,
  list: readonly QuestionAnswer[],
  wrong: number,
  topics: ReadonlyMap<string, StudyCatalog['topics'][number]>,
  disciplines: ReadonlyMap<string, StudyCatalog['disciplines'][number]>,
): MostMissedQuestion {
  // O assunto mostrado é o principal (§4.5).
  const topic = topics.get(mainTopicId(question))
  return {
    questionId: question.id,
    code: question.code,
    disciplineName: disciplines.get(topic?.disciplineId ?? '')?.name ?? '—',
    topicName: topic?.name ?? '—',
    statementPreview: statementPreview(question.statement),
    wrong,
    attempts: list.length,
    lastCorrect: list[list.length - 1].correct,
    history: [...list]
      .reverse()
      .slice(0, MOST_MISSED_HISTORY_LIMIT)
      .map((answer) => ({
        answeredAt: answer.answeredAt,
        choiceIndex: answer.choiceIndex,
        correct: answer.correct,
        origin: answer.origin,
      })),
  }
}

/**
 * As tentativas de simulado entregues, de todos os cursos, da mais recente à
 * mais antiga (§7).
 *
 * @param catalog - O catálogo.
 * @param mockExams - Os simulados.
 * @param attempts - As tentativas entregues.
 * @returns O histórico.
 */
export function buildMockExamHistory(
  catalog: StudyCatalog,
  mockExams: readonly MockExam[],
  attempts: readonly MockExamAttempt[],
): MockExamHistoryItem[] {
  const exams = new Map(mockExams.map((exam) => [exam.id, exam]))
  const courses = new Map(catalog.courses.map((course) => [course.id, course]))
  return [...attempts]
    .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))
    .flatMap((attempt) => {
      const exam = exams.get(attempt.mockExamId)
      if (!exam) return []
      return [
        {
          attemptId: attempt.id,
          mockExamId: exam.id,
          name: exam.name,
          courseShortName: courses.get(attempt.courseId)?.shortName ?? null,
          finishedAt: attempt.finishedAt,
          correctCount: attempt.correctCount,
          questionCount: attempt.answers.length,
          timedOut: attempt.timedOut,
        },
      ]
    })
}

/**
 * Um resumo por quiz respondido (§8), do respondido por último ao mais
 * antigo. Domínio: a última resposta ao item foi certa (regras de Quiz, §4).
 * Respostas a itens que saíram do quiz não contam.
 *
 * @param catalog - O catálogo.
 * @param answers - As respostas do aluno aos quizzes.
 * @returns O histórico.
 */
export function buildQuizHistory(
  catalog: StudyCatalog,
  answers: readonly QuizAnswer[],
): QuizHistoryItem[] {
  const disciplines = new Map(catalog.disciplines.map((discipline) => [discipline.id, discipline]))
  return catalog.quizzes
    .flatMap((quiz) => {
      const itemIds = new Set<string>(quiz.items.map((item) => item.id))
      const mine = answers
        .filter((answer) => answer.quizId === quiz.id && itemIds.has(answer.itemId))
        .sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))
      if (mine.length === 0) return []
      const lastByItem = new Map(mine.map((answer) => [answer.itemId, answer.correct]))
      return [
        {
          quizId: quiz.id,
          name: quiz.name,
          disciplineName: disciplines.get(quiz.disciplineId)?.name ?? '—',
          itemCount: quiz.items.length,
          seen: lastByItem.size,
          mastered: [...lastByItem.values()].filter(Boolean).length,
          answers: mine.length,
          correct: mine.filter((answer) => answer.correct).length,
          lastAnsweredAt: mine[mine.length - 1].answeredAt,
        },
      ]
    })
    .sort((a, b) => b.lastAnsweredAt.localeCompare(a.lastAnsweredAt))
}

/**
 * Quantos resumos estão revisados: vale o último registro de cada resumo
 * (regras de Aprendizado, §5).
 *
 * @param reviews - As revisões de resumo.
 * @returns O número de resumos revisados.
 */
export function countReviewedSummaries(reviews: readonly SummaryReview[]): number {
  const last = new Map<string, SummaryReview>()
  for (const review of reviews) {
    const previous = last.get(review.summaryId)
    if (!previous || review.reviewedAt >= previous.reviewedAt) last.set(review.summaryId, review)
  }
  return [...last.values()].filter((review) => review.reviewed).length
}

/** O que o Desempenho precisa. */
export interface PerformanceInput {
  catalog: StudyCatalog
  mockExams: readonly MockExam[]
  activity: StudentActivity
  /** O relógio real (§2.3). */
  now: Date
}

/**
 * O Desempenho inteiro (§3 a §8).
 *
 * @param input - Catálogo, simulados, atividade e instante.
 * @returns O Desempenho.
 */
export function buildPerformance(input: PerformanceInput): Performance {
  const { catalog, activity, now } = input
  const until = now.getTime()
  const answers = activity.questionAnswers.filter(
    (answer) => new Date(answer.answeredAt).getTime() <= until,
  )
  // O resumo conta o mesmo que a aba de simulados mostra.
  const mockExams = buildMockExamHistory(
    catalog,
    input.mockExams,
    activity.mockExamAttempts.filter((attempt) => new Date(attempt.finishedAt).getTime() <= until),
  )
  return {
    today: brasiliaCivilDate(now),
    summary: {
      answered: answers.length,
      correct: answers.filter((answer) => answer.correct).length,
      questions: new Set(answers.map((answer) => answer.questionId)).size,
      mockExams: mockExams.length,
      flashcardReviews: activity.flashcardReviews.length,
      summariesReviewed: countReviewedSummaries(activity.summaryReviews),
    },
    evolution: buildEvolution(answers, now),
    mostMissed: buildMostMissed(catalog, answers),
    mockExams,
    quizzes: buildQuizHistory(catalog, activity.quizAnswers),
  }
}

/**
 * As respostas de um período de dias de Brasília (§4.6): do primeiro ao
 * último dia, os dois incluídos, e nada depois de agora.
 *
 * @param answers - As respostas do aluno.
 * @param period - O período resolvido.
 * @param now - O relógio real (§2.3).
 * @returns As respostas do período.
 */
export function answersInPeriod(
  answers: readonly QuestionAnswer[],
  period: Pick<ResolvedSubjectPeriod, 'from' | 'to'>,
  now: Date,
): QuestionAnswer[] {
  const until = now.getTime()
  return answers.filter((answer) => {
    const at = new Date(answer.answeredAt)
    if (at.getTime() > until) return false
    const day = brasiliaCivilDate(at)
    return day >= period.from && day <= period.to
  })
}

/**
 * Os números de cada colega numa disciplina: a soma dos assuntos dela.
 *
 * @param crowd - Os colegas, por assunto.
 * @param topicDiscipline - A disciplina de cada assunto.
 * @returns Os colegas, por disciplina.
 */
function crowdByDiscipline(
  crowd: readonly CrowdTopicLines[],
  topicDiscipline: ReadonlyMap<string, string>,
): Map<string, CrowdLine>[] {
  return crowd.map((student) => {
    const lines = new Map<string, CrowdLine>()
    for (const [topicId, line] of student.topics) {
      const disciplineId = topicDiscipline.get(topicId)
      if (!disciplineId) continue
      const sum = lines.get(disciplineId) ?? { answered: 0, correct: 0 }
      lines.set(disciplineId, {
        answered: sum.answered + line.answered,
        correct: sum.correct + line.correct,
      })
    }
    return lines
  })
}

/** O que a aba por disciplina e assunto precisa (§4.6 a §4.10). */
export interface PerformanceSubjectsInput {
  catalog: StudyCatalog
  activity: Pick<StudentActivity, 'questionAnswers'>
  /** O curso da turma e dos atalhos (§4.9 e §4.10), ou `null` sem curso (§4.15). */
  courseId: string | null
  period: ResolvedSubjectPeriod
  /** Os colegas do curso, por assunto, no mesmo período (§4.9). */
  crowd: readonly CrowdTopicLines[]
  /** O relógio real (§2.3). */
  now: Date
}

/**
 * A aba por disciplina e assunto num período (§4.6 a §4.10): a rosca, as
 * linhas com os números, a posição na turma do curso e o que os atalhos
 * precisam. Só a posição e os atalhos dependem do curso (adendo do percentil).
 *
 * @param input - Catálogo, respostas, curso, período, colegas e instante.
 * @returns A aba.
 */
export function buildPerformanceSubjects(input: PerformanceSubjectsInput): PerformanceSubjects {
  const { catalog, courseId, period, crowd, now } = input
  const answers = answersInPeriod(input.activity.questionAnswers, period, now)
  const topics = indexTopics(catalog.topics)
  const topicDiscipline = new Map(catalog.topics.map((topic) => [topic.id, topic.disciplineId]))
  const classmatesByDiscipline = crowdByDiscipline(crowd, topicDiscipline)
  // §4.15: sem curso, os atalhos contam no catálogo inteiro.
  const courseQuestions = catalog.questions.filter((question) => isInScope(question, courseId))
  const learnTopicIds = new Set(
    [...catalog.summaries, ...catalog.mindMaps]
      .filter((item) => isInScope(item, courseId))
      .map((item) => item.topicId),
  )
  const learnDisciplineIds = new Set(
    [...learnTopicIds].flatMap((topicId) => {
      const disciplineId = topicDiscipline.get(topicId)
      return disciplineId ? [disciplineId] : []
    }),
  )

  const disciplines: PerformanceDiscipline[] = buildDisciplineLines(catalog, answers).map(
    ({ topics: topicLines, ...line }) => ({
      ...line,
      ...classPercentile(
        line,
        classmatesByDiscipline.map((lines) => lines.get(line.id) ?? { answered: 0, correct: 0 }),
      ),
      // §4.10: as questões do curso que têm a disciplina entre as suas (§4.5).
      questionCount: courseQuestions.filter((question) =>
        questionDisciplineIds(question, topics).includes(line.id),
      ).length,
      hasLearn: learnDisciplineIds.has(line.id),
      topics: topicLines.map((topic) => ({
        ...topic,
        ...classPercentile(
          topic,
          crowd.map((student) => student.topics.get(topic.id) ?? { answered: 0, correct: 0 }),
        ),
        questionCount: courseQuestions.filter((question) => question.topicIds.includes(topic.id))
          .length,
        hasLearn: learnTopicIds.has(topic.id),
      })),
    }),
  )

  return {
    courseId,
    classSize: crowd.length,
    period: period.period,
    from: period.from,
    to: period.to,
    totals: {
      answered: answers.length,
      correct: answers.filter((answer) => answer.correct).length,
    },
    disciplines,
  }
}
