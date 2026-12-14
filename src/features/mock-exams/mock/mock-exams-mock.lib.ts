// Mocks
import { demoUuid } from '#/shared/mocks/demo-world'

// Local
import {
  buildComposition,
  gradeAttempt,
  isComplete,
  maxPointsOf,
  sectionOf,
} from './mock-exams-grading.lib'

// Types
import type {
  MockExamAttempt,
  MockExamDraft,
  QuestionAnswer,
} from '#/shared/types/student-activity.types'
import type { Course, MockExam, Question, StudyCatalog } from '#/shared/types/study-catalog.types'
import type {
  AttemptSummary,
  AttemptView,
  InProgressAttempt,
  MockExamDetail,
  MockExamListItem,
  SavedChoice,
} from '../types/mock-exams.types'

/*
  As vistas de Simulados (regras de Simulados; ADR 0004, decisão 5): o
  rascunho é a tentativa em andamento, com o prazo; a entrega o troca pela
  tentativa entregue e grava as respostas marcadas no histórico.
*/

/** O que as vistas precisam do catálogo. */
export type MockExamContext = {
  catalog: StudyCatalog
  course: Course
  exam: MockExam
}

/**
 * As questões do simulado, na ordem da prova.
 *
 * @param catalog - O catálogo.
 * @param exam - O simulado.
 * @returns As questões que o catálogo tem.
 */
export function questionsOf(catalog: StudyCatalog, exam: MockExam): Question[] {
  const byId = new Map(catalog.questions.map((question) => [question.id, question]))
  return exam.questionIds
    .map((id) => byId.get(id))
    .filter((question): question is Question => question !== undefined)
}

/** As questões com a marcação, na ordem da prova. */
function withChoices(questions: readonly Question[], choices: readonly SavedChoice[]) {
  const chosen = new Map(choices.map((choice) => [choice.questionId, choice.choiceIndex]))
  return questions.map((question) => ({ question, choiceIndex: chosen.get(question.id) ?? null }))
}

/**
 * Uma tentativa entregue, em resumo (§8).
 *
 * @param context - Catálogo, curso e simulado.
 * @param attempt - A tentativa.
 * @returns O resumo, com a nota e o resultado.
 */
export function toAttemptSummary(
  context: MockExamContext,
  attempt: MockExamAttempt,
): AttemptSummary {
  const result = gradeAttempt(
    context.course,
    withChoices(questionsOf(context.catalog, context.exam), attempt.answers),
  )
  return {
    id: attempt.id,
    startedAt: attempt.startedAt,
    finishedAt: attempt.finishedAt,
    timedOut: attempt.timedOut,
    points: result.points,
    maxPoints: result.maxPoints,
    correctCount: result.correctCount,
    questionCount: result.questionCount,
    verdict: result.verdict,
  }
}

/** As tentativas do simulado, da mais recente à mais antiga (§8). */
function attemptsOf(exam: MockExam, attempts: readonly MockExamAttempt[]): MockExamAttempt[] {
  return attempts
    .filter((attempt) => attempt.mockExamId === exam.id)
    .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))
}

/** O rascunho do simulado, como tentativa em andamento. */
function inProgressOf(exam: MockExam, drafts: readonly MockExamDraft[]): InProgressAttempt | null {
  const draft = drafts.find((item) => item.mockExamId === exam.id)
  return draft ? { attemptId: draft.id, expiresAt: draft.expiresAt } : null
}

/**
 * Um simulado na lista do curso (§2.2).
 *
 * @param context - Catálogo, curso e simulado.
 * @param attempts - As tentativas entregues do aluno.
 * @param drafts - As tentativas em andamento.
 * @returns O item da lista.
 */
export function toListItem(
  context: MockExamContext,
  attempts: readonly MockExamAttempt[],
  drafts: readonly MockExamDraft[],
): MockExamListItem {
  const { course, exam } = context
  const mine = attemptsOf(exam, attempts)
  return {
    id: exam.id,
    name: exam.name,
    questionCount: exam.questionIds.length,
    durationMinutes: exam.durationMinutes,
    alternatives: course.alternatives,
    attemptCount: mine.length,
    lastAttempt: mine[0] ? toAttemptSummary(context, mine[0]) : null,
    inProgress: inProgressOf(exam, drafts),
  }
}

/**
 * O simulado com as regras de antes de começar e as tentativas (§3 e §8).
 *
 * @param context - Catálogo, curso e simulado.
 * @param attempts - As tentativas entregues do aluno.
 * @param drafts - As tentativas em andamento.
 * @returns O detalhe.
 */
export function toDetail(
  context: MockExamContext,
  attempts: readonly MockExamAttempt[],
  drafts: readonly MockExamDraft[],
): MockExamDetail {
  const { catalog, course, exam } = context
  const composition = buildComposition(course, questionsOf(catalog, exam))
  return {
    id: exam.id,
    courseId: course.id,
    courseName: course.name,
    name: exam.name,
    questionCount: exam.questionIds.length,
    durationMinutes: exam.durationMinutes,
    alternatives: course.alternatives,
    totalPoints: course.totalPoints,
    maxPoints: maxPointsOf(composition),
    complete: isComplete(course, composition),
    composition,
    cutoff: course.cutoff,
    attempts: attemptsOf(exam, attempts).map((attempt) => toAttemptSummary(context, attempt)),
    inProgress: inProgressOf(exam, drafts),
  }
}

/**
 * A tentativa: em andamento, sem correção; entregue, com a correção e a nota.
 *
 * @param context - Catálogo, curso e simulado.
 * @param tentative - O rascunho ou a tentativa entregue.
 * @returns A vista da tentativa.
 */
export function toAttemptView(
  context: MockExamContext,
  tentative:
    { kind: 'draft'; draft: MockExamDraft } | { kind: 'finished'; attempt: MockExamAttempt },
): AttemptView {
  const { catalog, course, exam } = context
  const questions = questionsOf(catalog, exam)
  const finished = tentative.kind === 'finished'
  const choices = finished ? tentative.attempt.answers : tentative.draft.choices
  const graded = withChoices(questions, choices)
  const startedAt = finished ? tentative.attempt.startedAt : tentative.draft.startedAt
  return {
    id: finished ? tentative.attempt.id : tentative.draft.id,
    mockExamId: exam.id,
    mockExamName: exam.name,
    courseId: course.id,
    status: finished ? 'finished' : 'in_progress',
    startedAt,
    expiresAt: finished
      ? new Date(Date.parse(startedAt) + exam.durationMinutes * 60_000).toISOString()
      : tentative.draft.expiresAt,
    finishedAt: finished ? tentative.attempt.finishedAt : null,
    timedOut: finished ? tentative.attempt.timedOut : false,
    durationMinutes: exam.durationMinutes,
    questions: graded.map(({ question, choiceIndex }) => ({
      id: question.id,
      code: question.code,
      sectionName: sectionOf(course, question)?.name ?? '',
      statement: question.statement,
      alternatives: question.alternatives,
      choiceIndex,
      correction: finished
        ? {
            correctIndex: question.correctIndex,
            article: question.article,
            excerpts: question.excerpts,
            comment: question.comment,
          }
        : null,
    })),
    result: finished ? gradeAttempt(course, graded) : null,
  }
}

/**
 * Um rascunho novo, com tudo em branco e o prazo da duração (§3.2 e §4.5).
 *
 * @param input - O simulado, o id da tentativa e o instante do começo.
 * @returns O rascunho.
 */
export function startDraft(input: { exam: MockExam; id: string; now: Date }): MockExamDraft {
  const { exam, id, now } = input
  return {
    id,
    mockExamId: exam.id,
    courseId: exam.courseId,
    startedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + exam.durationMinutes * 60_000).toISOString(),
    choices: exam.questionIds.map((questionId) => ({ questionId, choiceIndex: null })),
  }
}

/**
 * A marcação do rascunho com as mudanças, só nas questões da prova.
 *
 * @param current - A marcação do rascunho.
 * @param changes - As marcações novas.
 * @returns A marcação atualizada, na ordem da prova.
 */
export function applyChoices(
  current: readonly SavedChoice[],
  changes: readonly SavedChoice[],
): SavedChoice[] {
  const changed = new Map(changes.map((change) => [change.questionId, change.choiceIndex]))
  return current.map((choice) =>
    changed.has(choice.questionId)
      ? { questionId: choice.questionId, choiceIndex: changed.get(choice.questionId) ?? null }
      : choice,
  )
}

/**
 * A entrega (§5): a tentativa com a nota e as respostas marcadas, que entram
 * no histórico com a origem "simulado" e o instante da entrega. Em branco não
 * entra no histórico (§5.3).
 *
 * @param input - O rascunho, as questões, o instante da entrega e se foi o tempo.
 * @returns A tentativa e as respostas.
 */
export function finishDraft(input: {
  draft: MockExamDraft
  questions: readonly Question[]
  finishedAt: string
  timedOut: boolean
}): { attempt: MockExamAttempt; answers: QuestionAnswer[] } {
  const { draft, questions, finishedAt, timedOut } = input
  const graded = withChoices(questions, draft.choices)
  const answers = graded.flatMap(({ question, choiceIndex }) =>
    choiceIndex === null
      ? []
      : [
          {
            id: demoUuid(`resposta-simulado:${draft.id}:${question.id}`),
            questionId: question.id,
            choiceIndex,
            correct: choiceIndex === question.correctIndex,
            answeredAt: finishedAt,
            origin: 'mock_exam' as const,
            notebookId: null,
          },
        ],
  )
  return {
    attempt: {
      id: draft.id,
      mockExamId: draft.mockExamId,
      courseId: draft.courseId,
      startedAt: draft.startedAt,
      finishedAt,
      answers: graded.map(({ question, choiceIndex }) => ({
        questionId: question.id,
        choiceIndex,
      })),
      correctCount: answers.filter((answer) => answer.correct).length,
      timedOut,
    },
    answers,
  }
}

/**
 * Os rascunhos cujo tempo acabou (§4.5): a leitura atrasada entrega no prazo.
 *
 * @param drafts - Os rascunhos.
 * @param now - O instante da leitura.
 * @returns Os vencidos e os que seguem em andamento.
 */
export function splitExpiredDrafts(
  drafts: readonly MockExamDraft[],
  now: Date,
): { expired: MockExamDraft[]; active: MockExamDraft[] } {
  const expired = drafts.filter((draft) => Date.parse(draft.expiresAt) <= now.getTime())
  return { expired, active: drafts.filter((draft) => !expired.includes(draft)) }
}
