// Mocks
import { demoUuid, isInScope } from '#/shared/mocks/demo-world'

// Lib
import { brasiliaWeekKey } from '#/shared/lib/brasilia-week.lib'
import { mainTopicId } from '#/shared/lib/question-topics.lib'
import { buildDisciplineScheme } from '#/shared/lib/course-syllabus.lib'
import { closedWeeklyErrorNotebooks } from '#/shared/lib/weekly-error-notebook.lib'

// Types
import type {
  NotebookDetail,
  NotebookRecord,
  NotebookReset,
  NotebookView,
} from '#/shared/types/notebook.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { Course, StudyCatalog } from '#/shared/types/study-catalog.types'
import type { WeeklyErrorNotebookContent } from '#/shared/lib/weekly-error-notebook.lib'
import type { NotebookErrorItem } from '../types/notebooks.types'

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

/**
 * As questões recuperadas de um caderno de erros (regras de Cadernos, §6.5;
 * D37): as que o aluno acertou, em qualquer origem e data, depois do último
 * erro delas na semana do caderno. Um erro novo depois do acerto não desfaz.
 *
 * @param content - O caderno de erros da semana.
 * @param answers - As respostas do aluno, de qualquer origem.
 * @returns Os ids das questões recuperadas.
 */
export function recoveredQuestionIds(
  content: Pick<WeeklyErrorNotebookContent, 'weekStart' | 'questionIds'>,
  answers: readonly QuestionAnswer[],
): Set<string> {
  const inNotebook = new Set(content.questionIds)
  const lastWrong = new Map<string, string>()
  for (const answer of answers) {
    if (answer.correct || !inNotebook.has(answer.questionId)) continue
    if (brasiliaWeekKey(new Date(answer.answeredAt)) !== content.weekStart) continue
    const previous = lastWrong.get(answer.questionId)
    if (previous === undefined || answer.answeredAt > previous) {
      lastWrong.set(answer.questionId, answer.answeredAt)
    }
  }
  const recovered = new Set<string>()
  for (const answer of answers) {
    if (!answer.correct) continue
    const wrongAt = lastWrong.get(answer.questionId)
    // O acerto no mesmo instante (o mesmo simulado) não vem depois do erro.
    if (wrongAt !== undefined && Date.parse(answer.answeredAt) > Date.parse(wrongAt)) {
      recovered.add(answer.questionId)
    }
  }
  return recovered
}

/** O que a ordem das mais erradas precisa (regras de Cadernos, §5.7). */
export type NotebookErrorsInput = {
  /** O caderno de erros. */
  content: Pick<WeeklyErrorNotebookContent, 'weekStart' | 'questionIds'>
  answers: readonly QuestionAnswer[]
  catalog: Pick<
    StudyCatalog,
    'questions' | 'topics' | 'disciplines' | 'courses' | 'summaries' | 'mindMaps'
  >
  /**
   * O curso em que "Resolver o assunto" conta as questões (§5.9) e em que
   * "Estudar assunto" procura o conteúdo do Aprendizado (§5.10); `null`, sem
   * curso, conta no catálogo inteiro (§5.11) e não tem "Estudar assunto"
   * (§5.13, D68).
   */
  courseId: string | null
}

/**
 * O assunto no Aprendizado do curso, para "Estudar assunto" (§5.10): `null`
 * sem curso, porque o Aprendizado pede um (§5.13, D68), ou sem resumo nem
 * mapa do assunto no curso; senão, o resumo do assunto que corresponde a um
 * subassunto da questão (o primeiro na ordem do assunto), ou `null` quando
 * nenhum corresponde.
 */
function learnTarget(
  catalog: Pick<StudyCatalog, 'summaries' | 'mindMaps'>,
  courseId: string | null,
  topicId: string,
  subtopicIds: readonly string[],
): { summaryId: string | null } | null {
  if (courseId === null) return null
  const summaries = catalog.summaries
    .filter((summary) => summary.topicId === topicId && isInScope(summary, courseId))
    .sort((a, b) => a.order - b.order)
  const hasMap = catalog.mindMaps.some((map) => map.topicId === topicId && isInScope(map, courseId))
  if (summaries.length === 0 && !hasMap) return null
  const match = summaries.find(
    (summary) => summary.subtopicId !== null && subtopicIds.includes(summary.subtopicId),
  )
  return { summaryId: match?.id ?? null }
}

/**
 * Onde "Resolver o assunto" abre Questões e quantas questões entram (§5.9 e
 * §5.14, D70): as que têm o assunto entre os seus, principal ou não. Com
 * curso, as do curso; sem nenhuma, as de "Todas as questões" (o catálogo
 * inteiro). Sem curso, o catálogo inteiro, sem escopo.
 *
 * @param catalog - O catálogo.
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param topicId - O assunto principal da questão.
 * @returns O escopo e a contagem.
 */
export function solveTopicTarget(
  catalog: Pick<StudyCatalog, 'questions'>,
  courseId: string | null,
  topicId: string,
): Pick<NotebookErrorItem['topic'], 'questionsScope' | 'questionCount'> {
  const count = (scopeCourseId: string | null) =>
    catalog.questions.filter(
      (item) => item.topicIds.includes(topicId) && isInScope(item, scopeCourseId),
    ).length
  if (courseId === null) return { questionsScope: null, questionCount: count(null) }
  const inCourse = count(courseId)
  return inCourse > 0
    ? { questionsScope: 'course', questionCount: inCourse }
    : { questionsScope: 'all', questionCount: count(null) }
}

/**
 * As questões do caderno de erros da mais errada à menos errada (§5.7; D38):
 * pelo total de erros no histórico inteiro, de qualquer origem; no empate, a
 * errada mais recentemente primeiro, e depois a ordem do caderno. Cada uma
 * leva o assunto principal, com onde "Resolver o assunto" abre e quantas
 * questões o têm entre os seus (§5.9 e §5.14), e se está recuperada (§6.5).
 * Questão que saiu do catálogo não entra.
 *
 * @param input - O caderno, as respostas, o catálogo e o curso.
 * @returns As questões na ordem das mais erradas.
 */
export function rankNotebookErrors(input: NotebookErrorsInput): NotebookErrorItem[] {
  const { content, answers, catalog, courseId } = input
  const recovered = recoveredQuestionIds(content, answers)
  const questions = new Map(catalog.questions.map((question) => [question.id, question]))
  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  // §5.12: com curso, a disciplina do edital; sem curso, a do sistema.
  const scheme = buildDisciplineScheme(catalog, courseId)
  const errors = new Map<string, { count: number; lastAt: string }>()
  for (const answer of answers) {
    if (answer.correct) continue
    const current = errors.get(answer.questionId)
    errors.set(answer.questionId, {
      count: (current?.count ?? 0) + 1,
      lastAt: current && current.lastAt > answer.answeredAt ? current.lastAt : answer.answeredAt,
    })
  }

  const items = content.questionIds.flatMap((questionId, index): NotebookErrorItem[] => {
    const question = questions.get(questionId)
    const topic = question ? topics.get(mainTopicId(question)) : undefined
    const discipline = topic ? scheme.disciplineOf(topic.id) : null
    if (!question || !topic || !discipline) return []
    const error = errors.get(questionId)
    return [
      {
        questionId,
        code: question.code,
        position: index + 1,
        errorCount: error?.count ?? 0,
        lastErrorAt: error?.lastAt ?? null,
        recovered: recovered.has(questionId),
        topic: {
          id: topic.id,
          name: topic.name,
          disciplineName: discipline.name,
          ...solveTopicTarget(catalog, courseId, topic.id),
          // §5.10: o assunto principal no Aprendizado do curso, se tiver conteúdo.
          learn: learnTarget(catalog, courseId, topic.id, question.subtopicIds),
        },
      },
    ]
  })
  return items.sort(
    (a, b) =>
      b.errorCount - a.errorCount ||
      (b.lastErrorAt ?? '').localeCompare(a.lastErrorAt ?? '') ||
      a.position - b.position,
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
    // §6.5: no caderno de erros, do histórico; no do aluno, não há.
    recoveredCount:
      source.kind === 'weekly_errors'
        ? recoveredQuestionIds(source.content, input.answers).size
        : null,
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
