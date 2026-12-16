// Lib
import { addCivilDays, brasiliaCivilDate, brasiliaWeekKey } from '#/shared/lib/brasilia-week.lib'
import { richTextToPlain } from '#/shared/components/rich-text/lib/rich-text.lib'
import { mainTopicId } from '#/shared/lib/question-topics.lib'
import { buildDisciplineScheme, itemDisciplineOf } from '#/shared/lib/course-syllabus.lib'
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
import type { DisciplineScheme } from '#/shared/lib/course-syllabus.lib'
import type { QuestionClassification } from '#/shared/lib/question-topics.lib'
import type { QuestionsShortcutScope } from '#/shared/types/questions-shortcut.types'
import type { CrowdLine, CrowdQuestionLines } from '#/shared/mocks/demo-world'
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

/** As linhas da aba: as disciplinas e, com curso, o grupo "Fora do edital" (§4.18). */
export type SubjectLines = {
  disciplines: DisciplineLine[]
  /** Nulo sem curso, ou sem resposta fora do edital. */
  outOfSyllabus: (RateLine & { disciplines: DisciplineLine[] }) | null
}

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

/** As linhas em que uma questão conta (§4.5). */
export type QuestionLineKeys = {
  /** Cada assunto dela que o catálogo tem. */
  topicIds: string[]
  /** Cada disciplina na tela dos assuntos dela, sem repetir. */
  disciplineIds: string[]
}

/**
 * As linhas em que uma questão conta (§4.5 e §4.19): em cada assunto dela e
 * uma vez só em cada disciplina, a do edital com curso ou a do sistema. A
 * mesma chave soma o aluno e os colegas da turma.
 *
 * @param question - A questão.
 * @param topics - Os assuntos que o catálogo tem.
 * @param scheme - A vista das disciplinas do curso, ou sem curso.
 * @returns Os assuntos e as disciplinas da questão.
 */
export function questionLines(
  question: QuestionClassification,
  topics: ReadonlyMap<string, unknown>,
  scheme: Pick<DisciplineScheme, 'questionDisciplineIds'>,
): QuestionLineKeys {
  return {
    topicIds: question.topicIds.filter((topicId) => topics.has(topicId)),
    // As disciplinas já vêm sem repetição: dois assuntos de Português, uma linha só.
    disciplineIds: scheme.questionDisciplineIds(question),
  }
}

/**
 * Por disciplina e assunto (§4.1 e §4.2): só o que tem resposta. Resposta a
 * questão que saiu do catálogo não entra. A questão em vários assuntos conta
 * em cada um deles, e uma vez só em cada disciplina (§4.5): a linha da
 * disciplina nunca soma a mesma resposta duas vezes.
 *
 * Com curso, as disciplinas são as seções do edital, na ordem dele, e os
 * assuntos seguem a ordem do edital; o que o edital não cobre vai para o
 * grupo "Fora do edital", pelas disciplinas do sistema, contando cada
 * questão uma vez no grupo (§4.18). Sem curso, a classificação do sistema
 * (§2.2), sem grupo.
 *
 * @param catalog - O catálogo.
 * @param answers - As respostas do aluno.
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @returns As disciplinas e o grupo de fora do edital.
 */
export function buildSubjectLines(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
  courseId: string | null,
): SubjectLines {
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  const scheme = buildDisciplineScheme(catalog, courseId)
  const disciplineLines = new Map<string, RateLine>()
  const topicLines = new Map<string, RateLine>()
  const outLine = emptyLine()
  /** Soma a questão na linha da chave, criando a linha. */
  const add = (lines: Map<string, RateLine>, key: string, list: readonly QuestionAnswer[]) => {
    const line = lines.get(key) ?? emptyLine()
    addQuestion(line, list)
    lines.set(key, line)
  }

  for (const [questionId, list] of answersByQuestion(answers)) {
    const question = questions.get(questionId)
    if (!question) continue
    const keys = questionLines(question, topics, scheme)
    for (const topicId of keys.topicIds) add(topicLines, topicId, list)
    for (const disciplineId of keys.disciplineIds) add(disciplineLines, disciplineId, list)
    // §4.18: a questão com algum assunto fora do edital conta uma vez no grupo.
    if (question.topicIds.some((topicId) => topics.has(topicId) && !scheme.isInSyllabus(topicId))) {
      addQuestion(outLine, list)
    }
  }

  // Cada assunto respondido na disciplina dele, na ordem da tela.
  const grouped = new Map<string, { order: number; outOfSyllabus: boolean; line: DisciplineLine }>()
  for (const topicId of [...topicLines.keys()].sort(scheme.compareTopics)) {
    const discipline = scheme.disciplineOf(topicId)
    const line = discipline ? disciplineLines.get(discipline.id) : undefined
    if (!discipline || !line) continue
    const entry = grouped.get(discipline.id) ?? {
      order: discipline.order,
      outOfSyllabus: discipline.outOfSyllabus,
      line: { id: discipline.id, name: discipline.name, ...line, topics: [] },
    }
    entry.line.topics.push({
      id: topicId,
      name: topics.get(topicId)?.name ?? '',
      ...(topicLines.get(topicId) ?? emptyLine()),
    })
    grouped.set(discipline.id, entry)
  }
  const ordered = [...grouped.values()].sort((a, b) => a.order - b.order)
  const outside = ordered.filter((entry) => entry.outOfSyllabus).map((entry) => entry.line)

  return {
    disciplines: ordered.filter((entry) => !entry.outOfSyllabus).map((entry) => entry.line),
    outOfSyllabus: outside.length > 0 ? { ...outLine, disciplines: outside } : null,
  }
}

/**
 * Por disciplina e assunto, sem curso: a classificação do sistema (§2.2 e
 * §4.1), na ordem dela.
 *
 * @param catalog - O catálogo.
 * @param answers - As respostas do aluno.
 * @returns As disciplinas, com os assuntos dentro.
 */
export function buildDisciplineLines(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
): DisciplineLine[] {
  return buildSubjectLines(catalog, answers, null).disciplines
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
 * no empate, a errada por último. Questão nunca errada não entra. Com curso,
 * a disciplina é a do edital; fora dele, a do sistema (§4.18).
 *
 * @param catalog - O catálogo.
 * @param answers - As respostas do aluno.
 * @param courseId - O curso ativo, só para o nome da disciplina; `null`, a do sistema.
 * @returns Até 10 questões, com as tentativas da mais recente à mais antiga.
 */
export function buildMostMissed(
  catalog: StudyCatalog,
  answers: readonly QuestionAnswer[],
  courseId: string | null = null,
): MostMissedQuestion[] {
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  const scheme = buildDisciplineScheme(catalog, courseId)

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
    .map(({ question, list, wrong }) =>
      toMostMissed(question, list, wrong, topics, (topicId) => scheme.disciplineOf(topicId)?.name),
    )
}

function toMostMissed(
  question: Question,
  list: readonly QuestionAnswer[],
  wrong: number,
  topics: ReadonlyMap<string, StudyCatalog['topics'][number]>,
  disciplineName: (topicId: string) => string | undefined,
): MostMissedQuestion {
  // O assunto mostrado é o principal (§4.5).
  const topic = topics.get(mainTopicId(question))
  return {
    questionId: question.id,
    code: question.code,
    disciplineName: (topic && disciplineName(topic.id)) ?? '—',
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
 * Respostas a itens que saíram do quiz não contam. Com curso, a disciplina é
 * a do edital, como na lista de quizzes (§4.18; regras de Quiz, §2.8).
 *
 * @param catalog - O catálogo.
 * @param answers - As respostas do aluno aos quizzes.
 * @param courseId - O curso ativo, só para o nome da disciplina; `null`, a do sistema.
 * @returns O histórico.
 */
export function buildQuizHistory(
  catalog: StudyCatalog,
  answers: readonly QuizAnswer[],
  courseId: string | null = null,
): QuizHistoryItem[] {
  const scheme = buildDisciplineScheme(catalog, courseId)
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
          disciplineName: itemDisciplineOf(scheme, quiz)?.name ?? '—',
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
 * Se o histórico de quizzes vazio leva aos quizzes (§4.20, D68): o curso tem
 * algum quiz; sem curso, o Quiz pede um, e não leva.
 *
 * @param catalog - O catálogo.
 * @param courseId - O curso pedido, ou `null` sem curso.
 * @returns Se há quiz para fazer.
 */
export function hasCourseQuizzes(
  catalog: Pick<StudyCatalog, 'quizzes'>,
  courseId: string | null,
): boolean {
  return courseId !== null && catalog.quizzes.some((quiz) => isInScope(quiz, courseId))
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
  /** O curso ativo, só para os nomes das disciplinas (§4.18); `null` sem curso. */
  courseId?: string | null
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
    mostMissed: buildMostMissed(catalog, answers, input.courseId ?? null),
    mockExams,
    quizzes: buildQuizHistory(catalog, activity.quizAnswers, input.courseId ?? null),
    hasQuizzes: hasCourseQuizzes(catalog, input.courseId ?? null),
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

/** Os números de um colega por assunto e por disciplina na tela (§4.19). */
export type ClassmateLines = {
  topics: Map<string, CrowdLine>
  disciplines: Map<string, CrowdLine>
}

/**
 * Os números de cada colega por assunto e por disciplina (§4.19): somados
 * questão a questão pela mesma chave do aluno (`questionLines`), a questão
 * em cada assunto dela e uma vez só em cada disciplina. Questão que saiu do
 * catálogo não entra.
 *
 * @param catalog - O catálogo.
 * @param crowd - Os colegas, por questão.
 * @param scheme - A vista das disciplinas do curso, ou sem curso.
 * @returns As linhas de cada colega, na ordem da turma.
 */
export function buildClassmateLines(
  catalog: Pick<StudyCatalog, 'questions' | 'topics'>,
  crowd: readonly CrowdQuestionLines[],
  scheme: Pick<DisciplineScheme, 'questionDisciplineIds'>,
): ClassmateLines[] {
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  /** Soma a questão na linha da chave, criando a linha. */
  const add = (lines: Map<string, CrowdLine>, key: string, line: CrowdLine) => {
    const sum = lines.get(key) ?? { answered: 0, correct: 0 }
    lines.set(key, { answered: sum.answered + line.answered, correct: sum.correct + line.correct })
  }
  return crowd.map((student) => {
    const lines: ClassmateLines = { topics: new Map(), disciplines: new Map() }
    for (const [questionId, line] of student.questions) {
      const question = questions.get(questionId)
      if (!question) continue
      const keys = questionLines(question, topics, scheme)
      for (const topicId of keys.topicIds) add(lines.topics, topicId, line)
      for (const disciplineId of keys.disciplineIds) add(lines.disciplines, disciplineId, line)
    }
    return lines
  })
}

/**
 * Onde "Resolver questões" abre Questões e sobre o que conta (§4.10, §4.15 e
 * §4.21): o escopo do atalho, as questões do recorte e as disciplinas dele.
 */
type SolveTarget = {
  questionsScope: QuestionsShortcutScope
  questions: readonly Question[]
  scheme: Pick<DisciplineScheme, 'questionDisciplineIds'>
}

/** O que a aba por disciplina e assunto precisa (§4.6 a §4.10). */
export interface PerformanceSubjectsInput {
  catalog: StudyCatalog
  activity: Pick<StudentActivity, 'questionAnswers'>
  /** O curso da turma e dos atalhos (§4.9 e §4.10), ou `null` sem curso (§4.15). */
  courseId: string | null
  period: ResolvedSubjectPeriod
  /** Os colegas do curso, por questão, no mesmo período (§4.9 e §4.19). */
  crowd: readonly CrowdQuestionLines[]
  /** O relógio real (§2.3). */
  now: Date
}

/**
 * A aba por disciplina e assunto num período (§4.6 a §4.10): a rosca, as
 * linhas com os números, a posição na turma do curso e o que os atalhos
 * precisam. Com curso, as disciplinas são as do edital, e o que ele não cobre
 * fica em "Fora do edital" (§4.18); a rosca conta tudo.
 *
 * @param input - Catálogo, respostas, curso, período, colegas e instante.
 * @returns A aba.
 */
export function buildPerformanceSubjects(input: PerformanceSubjectsInput): PerformanceSubjects {
  const { catalog, courseId, period, crowd, now } = input
  const answers = answersInPeriod(input.activity.questionAnswers, period, now)
  const scheme = buildDisciplineScheme(catalog, courseId)
  // Cada assunto na disciplina da tela: a do edital, ou a do sistema fora dele.
  const topicDiscipline = new Map(
    catalog.topics.flatMap((topic) => {
      const discipline = scheme.disciplineOf(topic.id)
      return discipline ? [[topic.id, discipline.id] as const] : []
    }),
  )
  const classmates = buildClassmateLines(catalog, crowd, scheme)
  // §4.15: sem curso, os atalhos contam no catálogo inteiro, sem escopo.
  const courseTarget: SolveTarget = {
    questionsScope: courseId === null ? null : 'course',
    questions: catalog.questions.filter((question) => isInScope(question, courseId)),
    scheme,
  }
  // §4.21 (D70): dentro de "Fora do edital", "Todas as questões": o catálogo
  // inteiro, com as disciplinas do sistema, como Questões o mostra ali.
  const allTarget: SolveTarget = {
    questionsScope: 'all',
    questions: catalog.questions.filter((question) => isInScope(question, null)),
    scheme: buildDisciplineScheme(catalog, null),
  }
  // §4.20 (D68): sem curso, o Aprendizado pede um, e nenhuma linha tem "Estudar assunto".
  const learnTopicIds = new Set(
    courseId === null
      ? []
      : [...catalog.summaries, ...catalog.mindMaps]
          .filter((item) => isInScope(item, courseId))
          .map((item) => item.topicId),
  )
  const learnDisciplineIds = new Set(
    [...learnTopicIds].flatMap((topicId) => {
      const disciplineId = topicDiscipline.get(topicId)
      return disciplineId ? [disciplineId] : []
    }),
  )

  /** A linha da disciplina com a turma e os atalhos (§4.9, §4.10 e §4.21). */
  const withExtras =
    (target: SolveTarget) =>
    ({ topics: topicLines, ...line }: DisciplineLine): PerformanceDiscipline => ({
      ...line,
      ...classPercentile(
        line,
        classmates.map((lines) => lines.disciplines.get(line.id) ?? { answered: 0, correct: 0 }),
      ),
      questionsScope: target.questionsScope,
      // §4.10, §4.18 e §4.21: as questões do recorte que têm a disciplina da tela entre as suas (§4.5).
      questionCount: target.questions.filter((question) =>
        target.scheme.questionDisciplineIds(question).includes(line.id),
      ).length,
      hasLearn: learnDisciplineIds.has(line.id),
      topics: topicLines.map((topic) => ({
        ...topic,
        ...classPercentile(
          topic,
          classmates.map((lines) => lines.topics.get(topic.id) ?? { answered: 0, correct: 0 }),
        ),
        questionsScope: target.questionsScope,
        questionCount: target.questions.filter((question) => question.topicIds.includes(topic.id))
          .length,
        hasLearn: learnTopicIds.has(topic.id),
      })),
    })

  const lines = buildSubjectLines(catalog, answers, courseId)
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
    disciplines: lines.disciplines.map(withExtras(courseTarget)),
    outOfSyllabus: lines.outOfSyllabus && {
      answered: lines.outOfSyllabus.answered,
      correct: lines.outOfSyllabus.correct,
      questions: lines.outOfSyllabus.questions,
      pendingErrors: lines.outOfSyllabus.pendingErrors,
      disciplines: lines.outOfSyllabus.disciplines.map(withExtras(allTarget)),
    },
  }
}
