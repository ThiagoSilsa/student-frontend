// Mocks
import { demoUuid } from '#/shared/mocks/demo-world'

// Lib
import { closedWeeklyErrorNotebooks } from '#/shared/lib/weekly-error-notebook.lib'

// Types
import type {
  NotebookDetail,
  NotebookRecord,
  NotebookReset,
  NotebookView,
} from '#/shared/types/notebook.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { Course } from '#/shared/types/study-catalog.types'
import type { WeeklyErrorNotebookContent } from '#/shared/lib/weekly-error-notebook.lib'

/*
  As regras de Cadernos que as rotas de mock aplicam (regras de Cadernos; ADR
  0004). Tudo é puro: recebe os cadernos guardados, os de erros das semanas
  fechadas, as respostas e os reinícios, e devolve o formato do contrato. É o
  que o `student-backend` vai fazer.
*/

/** O id estável do caderno de erros de uma semana (o backend grava uma linha por aluno e semana). */
export function weeklyNotebookId(weekStart: string): string {
  return demoUuid(`caderno-semanal:${weekStart}`)
}

/** Um caderno, dos dois tipos, antes de virar vista. */
export type NotebookSourceData =
  | { kind: 'custom'; record: NotebookRecord }
  | { kind: 'weekly_errors'; content: WeeklyErrorNotebookContent }

/** O id, a lista de questões e o instante de criação de qualquer caderno. */
function basicsOf(source: NotebookSourceData): {
  id: string
  questionIds: readonly string[]
  createdAt: string
} {
  return source.kind === 'custom'
    ? {
        id: source.record.id,
        questionIds: source.record.questionIds,
        createdAt: source.record.createdAt,
      }
    : {
        id: weeklyNotebookId(source.content.weekStart),
        questionIds: source.content.questionIds,
        createdAt: source.content.closedAt,
      }
}

/** O progresso de um caderno e onde a resolução começa (§4.2 e §4.4). */
export type NotebookProgressSummary = Pick<NotebookView, 'progress' | 'nextPosition' | 'solved'>

/**
 * O progresso: as questões do caderno respondidas nele desde a criação ou o
 * último reinício, pela última resposta a cada uma (regras de Cadernos,
 * §4.4). A questão tirada do caderno não conta (§4.6).
 *
 * @param input - O caderno, as respostas do aluno e o início da contagem.
 * @returns O progresso, a próxima posição e se está resolvido.
 */
export function notebookProgress(input: {
  notebookId: string
  questionIds: readonly string[]
  answers: readonly QuestionAnswer[]
  since: string
}): NotebookProgressSummary {
  const since = new Date(input.since).getTime()
  const last = new Map<string, QuestionAnswer>()
  for (const answer of input.answers) {
    if (answer.notebookId !== input.notebookId) continue
    if (new Date(answer.answeredAt).getTime() < since) continue
    const previous = last.get(answer.questionId)
    if (!previous || previous.answeredAt <= answer.answeredAt) last.set(answer.questionId, answer)
  }
  let correct = 0
  let wrong = 0
  for (const questionId of input.questionIds) {
    const answer = last.get(questionId)
    if (!answer) continue
    if (answer.correct) correct += 1
    else wrong += 1
  }
  const answered = correct + wrong
  const firstOpen = input.questionIds.findIndex((questionId) => !last.has(questionId))
  return {
    progress: { answered, correct, wrong },
    nextPosition: firstOpen === -1 ? 1 : firstOpen + 1,
    solved: input.questionIds.length > 0 && answered === input.questionIds.length,
  }
}

/** O último reinício de um caderno, ou `null` (§4.5). */
export function lastReset(notebookId: string, resets: readonly NotebookReset[]): string | null {
  return resets
    .filter((reset) => reset.notebookId === notebookId)
    .reduce<string | null>(
      (latest, reset) => (latest === null || reset.resetAt > latest ? reset.resetAt : latest),
      null,
    )
}

/** O que a vista de um caderno precisa. */
export interface NotebookViewInput {
  source: NotebookSourceData
  answers: readonly QuestionAnswer[]
  resets: readonly NotebookReset[]
  courses: readonly Pick<Course, 'id' | 'name'>[]
}

/**
 * O caderno como a lista o mostra (§6.2).
 *
 * @param input - O caderno, as respostas, os reinícios e os cursos.
 * @returns A vista.
 */
export function toNotebookView(input: NotebookViewInput): NotebookView {
  const { source } = input
  const { id, questionIds, createdAt } = basicsOf(source)
  const resetAt = lastReset(id, input.resets)
  const summary = notebookProgress({
    notebookId: id,
    questionIds,
    answers: input.answers,
    since: resetAt ?? createdAt,
  })
  const record = source.kind === 'custom' ? source.record : null
  const course = record?.courseId
    ? (input.courses.find((item) => item.id === record.courseId) ?? null)
    : null
  return {
    id,
    kind: source.kind,
    name: record?.name ?? null,
    weekStart: source.kind === 'weekly_errors' ? source.content.weekStart : null,
    source: record?.source ?? null,
    course: course ? { id: course.id, name: course.name } : null,
    questionCount: questionIds.length,
    ...summary,
    createdAt,
    resetAt,
  }
}

/**
 * O caderno com as questões, na ordem dele: o que a resolução lê.
 *
 * @param input - O caderno, as respostas, os reinícios e os cursos.
 * @returns O caderno com as questões.
 */
export function toNotebookDetail(input: NotebookViewInput): NotebookDetail {
  return { ...toNotebookView(input), questionIds: [...basicsOf(input.source).questionIds] }
}

/**
 * Todos os cadernos do aluno: os dele, do mais recente ao mais antigo, e os
 * de erros das semanas fechadas, da semana mais recente à mais antiga
 * (§5.5 e §6.1).
 *
 * @param records - Os cadernos que o aluno criou.
 * @param answers - As respostas do aluno.
 * @param now - O instante de referência (o fechamento das semanas).
 * @returns Os cadernos, dos dois tipos.
 */
export function allNotebookSources(
  records: readonly NotebookRecord[],
  answers: readonly QuestionAnswer[],
  now: Date,
): NotebookSourceData[] {
  const custom = [...records]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((record): NotebookSourceData => ({ kind: 'custom', record }))
  const weekly = closedWeeklyErrorNotebooks(answers, now).map((content): NotebookSourceData => ({
    kind: 'weekly_errors',
    content,
  }))
  return [...custom, ...weekly]
}

/**
 * O caderno de um id, dos dois tipos.
 *
 * @param sources - Os cadernos do aluno.
 * @param notebookId - O id.
 * @returns O caderno, ou `undefined`.
 */
export function findNotebookSource(
  sources: readonly NotebookSourceData[],
  notebookId: string,
): NotebookSourceData | undefined {
  return sources.find((source) => basicsOf(source).id === notebookId)
}

/**
 * Junta questões ao fim da lista, sem repetir (§2.4 e §3.4).
 *
 * @param current - As questões do caderno.
 * @param added - As questões a acrescentar.
 * @returns A lista nova.
 */
export function appendQuestions(current: readonly string[], added: readonly string[]): string[] {
  return [...new Set([...current, ...added])]
}
