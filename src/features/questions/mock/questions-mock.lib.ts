// Mocks
import { buildQuestionStatistics, isInCourse } from '#/shared/mocks/demo-world'

// Lib
import {
  indexTopics,
  mainSubtopicId,
  mainTopicId,
  otherTopicPairs,
  questionDisciplineIds,
} from '#/shared/lib/question-topics.lib'

// Constants
import { QUESTION_FILTER_KEYS } from '../constants/questions.constants'

// Types
import type {
  QuestionComment,
  QuestionReport,
  QuestionStatistics,
  StudentCommunity,
} from '#/shared/types/community.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { Question, StudyCatalog } from '#/shared/types/study-catalog.types'
import type {
  MyQuestionReport,
  PreviousAnswers,
  QuestionCommentView,
  QuestionFilterOptions,
  QuestionFilters,
  QuestionStatus,
  QuestionToSolve,
} from '../types/questions.types'

/*
  As regras de Questões que as rotas de mock aplicam (regras de Questões; ADR
  0002, adendo de Questões). Tudo aqui é puro: recebe o catálogo, as respostas
  e o que a sessão escreveu, e devolve o formato do contrato. É o que o
  `student-backend` vai fazer.
*/

/** As respostas de cada questão, em ordem cronológica. */
export type AnswersByQuestion = ReadonlyMap<string, readonly QuestionAnswer[]>

/**
 * Agrupa as respostas por questão, só as dadas até um instante.
 *
 * @param answers - As respostas do aluno, em qualquer ordem.
 * @param until - O instante limite (ISO), incluído. Sem ele, todas.
 * @returns As respostas de cada questão, da mais antiga à mais recente.
 */
export function groupAnswersByQuestion(
  answers: readonly QuestionAnswer[],
  until?: string,
): AnswersByQuestion {
  const limit = until === undefined ? Number.POSITIVE_INFINITY : new Date(until).getTime()
  const grouped = new Map<string, QuestionAnswer[]>()
  for (const answer of answers) {
    if (new Date(answer.answeredAt).getTime() > limit) continue
    const list = grouped.get(answer.questionId) ?? []
    list.push(answer)
    grouped.set(answer.questionId, list)
  }
  for (const list of grouped.values()) {
    list.sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))
  }
  return grouped
}

/**
 * A situação de uma questão pela última resposta (§3.3).
 *
 * @param answers - As respostas da questão, em ordem cronológica.
 * @returns Não respondida, ou se a última está certa ou errada.
 */
export function lastAnswerStatus(
  answers: readonly QuestionAnswer[] | undefined,
): Exclude<QuestionStatus, 'answered'> {
  const last = answers?.at(-1)
  if (!last) return 'unanswered'
  return last.correct ? 'correct' : 'wrong'
}

/**
 * Se a questão entra no filtro de situação (§3.3).
 *
 * @param wanted - A situação pedida.
 * @param answers - As respostas da questão até o instante do filtro.
 * @returns Se entra.
 */
export function matchesStatus(
  wanted: QuestionStatus,
  answers: readonly QuestionAnswer[] | undefined,
): boolean {
  const status = lastAnswerStatus(answers)
  return wanted === 'answered' ? status !== 'unanswered' : status === wanted
}

/** O que a filtragem precisa. */
export interface FilterQuestionsInput {
  catalog: StudyCatalog
  courseId: string
  filters: QuestionFilters
  /** As respostas do aluno até o instante do filtro (§3.3). */
  answers: AnswersByQuestion
}

/**
 * As questões do curso que passam nos filtros, na ordem do código (§2 e §3).
 *
 * @param input - Catálogo, curso, filtros e respostas.
 * @returns As questões.
 */
export function filterQuestions(input: FilterQuestionsInput): Question[] {
  const { filters } = input
  const topics = indexTopics(input.catalog.topics)
  // A questão em vários assuntos entra pelo que tiver (cursos e recorte, §4.4).
  return input.catalog.questions
    .filter((question) => isInCourse(question, input.courseId))
    .filter(
      (question) =>
        (!filters.disciplineId ||
          questionDisciplineIds(question, topics).includes(filters.disciplineId)) &&
        (!filters.topicId || question.topicIds.includes(filters.topicId)) &&
        (!filters.subtopicId || question.subtopicIds.includes(filters.subtopicId)) &&
        (!filters.origin || question.origin === filters.origin) &&
        (!filters.board || question.board === filters.board) &&
        (!filters.year || String(question.year) === filters.year) &&
        (!filters.difficulty || question.difficulty === filters.difficulty) &&
        (!filters.format || question.format === filters.format) &&
        (!filters.status || matchesStatus(filters.status, input.answers.get(question.id))),
    )
    .sort((a, b) => a.code - b.code)
}

/**
 * Lê os filtros da consulta, só os que o contrato conhece.
 *
 * @param query - A consulta da rota.
 * @returns Os filtros com valor.
 */
export function readQuestionFilters(query: URLSearchParams): QuestionFilters {
  const filters: Record<string, string> = {}
  for (const key of QUESTION_FILTER_KEYS) {
    const value = query.get(key)
    if (value) filters[key] = value
  }
  return filters
}

/**
 * As respostas anteriores, para o cabeçalho (§4.2).
 *
 * @param answers - As respostas da questão até o instante do filtro.
 * @returns O resumo, ou `null` sem resposta.
 */
export function summarizePreviousAnswers(
  answers: readonly QuestionAnswer[] | undefined,
): PreviousAnswers | null {
  const last = answers?.at(-1)
  if (!answers || !last) return null
  return {
    count: answers.length,
    correctCount: answers.filter((answer) => answer.correct).length,
    lastCorrect: last.correct,
    lastAnsweredAt: last.answeredAt,
  }
}

/**
 * A denúncia do aluno que a questão mostra: a aberta, ou a mais recente
 * (§9.2 e §9.3).
 *
 * @param question - A questão, na versão atual.
 * @param reports - As denúncias do aluno, em qualquer ordem.
 * @returns A denúncia, ou `null`.
 */
export function myReportFor(
  question: Question,
  reports: readonly QuestionReport[],
): MyQuestionReport | null {
  const mine = reports
    .filter((report) => report.questionId === question.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const shown = mine.find((report) => report.status === 'open') ?? mine[0]
  if (!shown) return null
  return {
    id: shown.id,
    type: shown.type,
    text: shown.text,
    createdAt: shown.createdAt,
    status: shown.status,
    teamReply: shown.teamReply,
    changedSince: question.version > shown.questionVersion,
  }
}

/**
 * A questão como a tela a recebe: sem o gabarito, com a trilha do assunto
 * principal, os outros assuntos (§4.14) e o que o aluno já fez nela (ADR 0002,
 * adendo de Questões; regras de Questões, §4.2).
 *
 * @param input - Catálogo, questão, respostas até o instante do filtro e denúncias.
 * @returns A questão para resolver.
 */
export function toQuestionToSolve(input: {
  catalog: StudyCatalog
  question: Question
  answers: readonly QuestionAnswer[] | undefined
  reports: readonly QuestionReport[]
}): QuestionToSolve {
  const { catalog, question } = input
  const topics = indexTopics(catalog.topics)
  const disciplines = new Map(catalog.disciplines.map((item) => [item.id, item]))
  const trail = (topicId: string, subtopicId: string | null) => {
    const topic = topics.get(topicId)
    const discipline = disciplines.get(topic?.disciplineId ?? '')
    if (!topic || !discipline) {
      throw new Error(`Questão ${question.code} fora da classificação do catálogo.`)
    }
    const subtopic = subtopicId ? topics.get(subtopicId) : undefined
    return {
      discipline: { id: discipline.id, name: discipline.name },
      topic: { id: topic.id, name: topic.name },
      subtopic: subtopic ? { id: subtopic.id, name: subtopic.name } : null,
    }
  }
  return {
    id: question.id,
    code: question.code,
    ...trail(mainTopicId(question), mainSubtopicId(question, topics)),
    otherTopics: otherTopicPairs(question, topics).map((pair) =>
      trail(pair.topicId, pair.subtopicId),
    ),
    origin: question.origin,
    board: question.board,
    year: question.year,
    organization: question.organization,
    position: question.position,
    format: question.format,
    difficulty: question.difficulty,
    statement: question.statement,
    alternatives: question.alternatives,
    version: question.version,
    previousAnswers: summarizePreviousAnswers(input.answers),
    myReport: myReportFor(question, input.reports),
  }
}

/**
 * Conta quantas vezes cada valor aparece, na ordem em que surgem. O item com
 * vários valores (a questão em dois assuntos) conta uma vez em cada um; o
 * valor repetido no mesmo item conta uma vez.
 */
function countBy<T>(
  items: readonly T[],
  keyOf: (item: T) => string | null | readonly string[],
): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const keys = keyOf(item)
    const list = keys === null ? [] : typeof keys === 'string' ? [keys] : new Set(keys)
    for (const key of list) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

/**
 * As opções dos filtros no curso, com quantas questões cada uma tem (§3.1).
 * A questão em vários assuntos conta em cada assunto e subassunto dela, e uma
 * vez só na disciplina (cursos e recorte, §4.4). Disciplinas e assuntos seguem
 * a ordem da classificação; bancas e formatos, a alfabética; anos, do mais
 * recente ao mais antigo.
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso.
 * @returns As opções.
 */
export function buildFilterOptions(catalog: StudyCatalog, courseId: string): QuestionFilterOptions {
  const questions = catalog.questions.filter((question) => isInCourse(question, courseId))
  const topicById = indexTopics(catalog.topics)
  const byTopic = countBy(questions, (question) => question.topicIds)
  const bySubtopic = countBy(questions, (question) => question.subtopicIds)
  const byDiscipline = countBy(questions, (question) => questionDisciplineIds(question, topicById))
  const alphabetical = (counts: Map<string, number>) =>
    [...counts]
      .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
      .map(([id, count]) => ({ id, count }))
  const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order

  return {
    courseId,
    total: questions.length,
    disciplines: catalog.disciplines
      .filter((discipline) => byDiscipline.has(discipline.id))
      .sort(byOrder)
      .map((discipline) => ({
        id: discipline.id,
        name: discipline.name,
        count: byDiscipline.get(discipline.id) ?? 0,
      })),
    topics: catalog.topics
      .filter((topic) => topic.parentId === null && byTopic.has(topic.id))
      .sort(byOrder)
      .map((topic) => ({
        id: topic.id,
        disciplineId: topic.disciplineId,
        name: topic.name,
        count: byTopic.get(topic.id) ?? 0,
      })),
    // O subassunto segue o assunto dele, e depois a própria ordem.
    subtopics: catalog.topics
      .filter((topic) => topic.parentId !== null && bySubtopic.has(topic.id))
      .sort(
        (a, b) =>
          (topicById.get(a.parentId ?? '')?.order ?? 0) -
            (topicById.get(b.parentId ?? '')?.order ?? 0) || a.order - b.order,
      )
      .map((topic) => ({
        id: topic.id,
        topicId: topic.parentId ?? '',
        name: topic.name,
        count: bySubtopic.get(topic.id) ?? 0,
      })),
    origins: (['past_exam', 'original'] as const)
      .map((id) => ({ id, count: questions.filter((question) => question.origin === id).length }))
      .filter((option) => option.count > 0),
    boards: alphabetical(countBy(questions, (question) => question.board)),
    years: [...countBy(questions, (question) => (question.year ? String(question.year) : null))]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([id, count]) => ({ id, count })),
    difficulties: (['easy', 'medium', 'hard'] as const)
      .map((id) => ({
        id,
        count: questions.filter((question) => question.difficulty === id).length,
      }))
      .filter((option) => option.count > 0),
    formats: alphabetical(countBy(questions, (question) => question.format)),
  }
}

/**
 * A estatística da questão: a da turma mais as respostas do aluno (§7).
 *
 * @param question - A questão.
 * @param answers - As respostas do aluno à questão.
 * @returns O total e as respostas por alternativa.
 */
export function buildStatistics(
  question: Question,
  answers: readonly QuestionAnswer[],
): QuestionStatistics {
  const crowd = buildQuestionStatistics(question)
  const choiceCounts = [...crowd.choiceCounts]
  let added = 0
  for (const answer of answers) {
    if (answer.choiceIndex >= choiceCounts.length) continue
    choiceCounts[answer.choiceIndex] += 1
    added += 1
  }
  return { questionId: question.id, totalAnswers: crowd.totalAnswers + added, choiceCounts }
}

/**
 * O histórico do aluno na questão, da resposta mais recente à mais antiga (§8).
 *
 * @param answers - As respostas da questão, em qualquer ordem.
 * @returns As respostas, da mais recente à mais antiga.
 */
export function buildHistory(answers: readonly QuestionAnswer[]): QuestionAnswer[] {
  return [...answers].sort((a, b) => b.answeredAt.localeCompare(a.answeredAt))
}

/** O que a lista de comentários precisa saber do aluno. */
export interface CommentViewer {
  /** O id de autor do aluno nos comentários. */
  authorId: string
  community: StudentCommunity
}

/**
 * Um comentário como o aluno o vê: as curtidas com a dele, e se é dele ou foi
 * denunciado por ele (§6).
 *
 * @param comment - O comentário.
 * @param viewer - O aluno e o que ele escreveu.
 * @returns O comentário para a tela.
 */
export function toCommentView(
  comment: QuestionComment,
  viewer: CommentViewer,
): QuestionCommentView {
  const likedByMe = viewer.community.commentLikes.some((like) => like.commentId === comment.id)
  return {
    id: comment.id,
    questionId: comment.questionId,
    authorName: comment.authorName,
    text: comment.text,
    createdAt: comment.createdAt,
    likes: comment.likes + (likedByMe ? 1 : 0),
    likedByMe,
    reportedByMe: viewer.community.commentReports.some((report) => report.commentId === comment.id),
    mine: comment.authorId === viewer.authorId,
  }
}

/**
 * Os comentários visíveis da questão, dos mais recentes aos mais antigos
 * (§6.1): os da turma e os do aluno, sem os ocultos pela moderação.
 *
 * @param questionId - A questão.
 * @param crowd - Os comentários da turma.
 * @param viewer - O aluno e o que ele escreveu.
 * @returns Os comentários para a tela.
 */
export function listQuestionComments(
  questionId: string,
  crowd: readonly QuestionComment[],
  viewer: CommentViewer,
): QuestionCommentView[] {
  return [...crowd, ...viewer.community.comments]
    .filter((comment) => comment.questionId === questionId && comment.status !== 'hidden')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((comment) => toCommentView(comment, viewer))
}
