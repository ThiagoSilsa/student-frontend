// Mocks
import { buildQuestionStatistics, isInScope } from '#/shared/mocks/demo-world'

// Lib
import { readQuestionFilterQuery } from '#/shared/lib/question-filter-lists.lib'
import {
  indexTopics,
  mainSubtopicId,
  mainTopicId,
  otherTopicPairs,
} from '#/shared/lib/question-topics.lib'
import { buildDisciplineScheme } from '#/shared/lib/course-syllabus.lib'
import type { DisciplineScheme, SchemeDiscipline } from '#/shared/lib/course-syllabus.lib'

// Lib
import { countFacets } from '../lib/question-facets.lib'
import type { FacetReader } from '../lib/question-facets.lib'

// Constants
import { QUESTION_FILTER_KEYS, QUESTION_STATUSES } from '../constants/questions.constants'

// Schemas
import { questionFilterListsSchema } from '../schemas/questions-search.schema'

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
  QuestionFilterKey,
  QuestionFilterOptions,
  QuestionFilters,
  QuestionScope,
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
 * Se a questão entra no filtro de situação (§3.3): basta uma das situações
 * pedidas (§3.9).
 *
 * @param wanted - As situações pedidas.
 * @param answers - As respostas da questão até o instante do filtro.
 * @returns Se entra.
 */
export function matchesStatus(
  wanted: readonly QuestionStatus[],
  answers: readonly QuestionAnswer[] | undefined,
): boolean {
  const status = lastAnswerStatus(answers)
  return wanted.some((item) => (item === 'answered' ? status !== 'unanswered' : status === item))
}

/**
 * O curso que recorta a lista e os filtros (§2.4 e §3.16): o ativo em "Meu
 * curso"; nenhum em "Todas as questões" e sem curso, que valem sobre o
 * catálogo inteiro, com as disciplinas do sistema.
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param scope - O escopo pedido; sem ele, "Meu curso".
 * @returns O curso do recorte, ou `null` para o catálogo inteiro.
 */
export function sliceCourseId(courseId: string | null, scope: QuestionScope = 'course') {
  return scope === 'all' ? null : courseId
}

/** O que a filtragem precisa. */
export interface FilterQuestionsInput {
  catalog: StudyCatalog
  /** O curso ativo, ou `null` sem curso: o catálogo inteiro (§2.3). */
  courseId: string | null
  /** Com curso, "Meu curso" (o padrão) ou "Todas as questões" (§3.16). */
  scope?: QuestionScope
  filters: QuestionFilters
  /** As respostas do aluno até o instante do filtro (§3.3). */
  answers: AnswersByQuestion
}

/** O que a leitura dos filtros precisa saber da questão. */
type FilterContext = {
  /** As disciplinas da tela: as do edital do curso, ou as do sistema (§3.15). */
  scheme: DisciplineScheme
  answers: AnswersByQuestion
}

/**
 * Os valores de uma questão em cada filtro (§3.1): as disciplinas saem dos
 * assuntos (cursos e recorte, §4.4), e com curso são as do edital (§3.15);
 * a situação sai da última resposta até o instante do filtro (§3.3), e
 * "respondida" vale para a certa e a errada.
 */
function questionValues(
  question: Question,
  context: FilterContext,
): Record<QuestionFilterKey, readonly string[]> {
  const status = lastAnswerStatus(context.answers.get(question.id))
  return {
    disciplineIds: context.scheme.questionDisciplineIds(question),
    topicIds: question.topicIds,
    subtopicIds: question.subtopicIds,
    origins: [question.origin],
    boards: question.board === null ? [] : [question.board],
    years: question.year === null ? [] : [String(question.year)],
    difficulties: [question.difficulty],
    formats: [question.format],
    statuses: status === 'unanswered' ? [status] : ['answered', status],
  }
}

/**
 * Como cada filtro lê a questão (§3.9): sem valor escolhido, passa tudo; com
 * valores, basta um deles (OU). Os valores de cada questão são lidos uma vez.
 */
function filterReaders(
  filters: QuestionFilters,
  context: FilterContext,
): Record<QuestionFilterKey, FacetReader<Question>> {
  const cache = new Map<string, Record<QuestionFilterKey, readonly string[]>>()
  const valuesOf = (question: Question) => {
    let values = cache.get(question.id)
    if (!values) {
      values = questionValues(question, context)
      cache.set(question.id, values)
    }
    return values
  }
  const readers = {} as Record<QuestionFilterKey, FacetReader<Question>>
  for (const key of QUESTION_FILTER_KEYS) {
    const chosen = filters[key]?.length ? new Set<string>(filters[key]) : null
    readers[key] = {
      matches: (question) => !chosen || valuesOf(question)[key].some((value) => chosen.has(value)),
      valuesOf: (question) => valuesOf(question)[key],
    }
  }
  return readers
}

/**
 * As questões do curso que passam nos filtros, na ordem do código (§2 e §3).
 * Dentro de um filtro basta um dos valores; entre filtros, valem todos
 * (§3.9). A questão em vários assuntos entra pelo que tiver (cursos e
 * recorte, §4.4): basta um dos assuntos, subassuntos ou disciplinas dela.
 * Com curso, a disciplina é a do edital: um id que não é disciplina do
 * recorte não casa com nenhuma questão (§3.15). Em "Todas as questões", o
 * catálogo inteiro com as disciplinas do sistema, como sem curso (§3.16).
 *
 * @param input - Catálogo, curso, escopo, filtros e respostas.
 * @returns As questões.
 */
export function filterQuestions(input: FilterQuestionsInput): Question[] {
  const courseId = sliceCourseId(input.courseId, input.scope)
  const readers = Object.values<FacetReader<Question>>(
    filterReaders(input.filters, {
      scheme: buildDisciplineScheme(input.catalog, courseId),
      answers: input.answers,
    }),
  )
  return input.catalog.questions
    .filter((question) => isInScope(question, courseId))
    .filter((question) => readers.every((reader) => reader.matches(question)))
    .sort((a, b) => a.code - b.code)
}

/**
 * Lê os filtros da consulta (ADR 0002, adendo de 2026-12-15): o nome no
 * plural, repetido para cada valor (§3.11). Só os nomes do contrato; um valor
 * que o filtro não aceita (uma situação que não existe, um ano com três
 * dígitos) recusa a consulta.
 *
 * @param query - A consulta da rota.
 * @returns Os filtros com valor, ou `null` com um valor inválido.
 */
export function readQuestionFilters(query: URLSearchParams): QuestionFilters | null {
  const parsed = questionFilterListsSchema.safeParse(readQuestionFilterQuery(query))
  return parsed.success ? parsed.data : null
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
 * adendo de Questões; regras de Questões, §4.2). Com curso, a disciplina da
 * trilha é a do edital (§4.17), também em "Todas as questões" quando o edital
 * cobre o assunto; quando não cobre, a do sistema (§4.18).
 *
 * @param input - Catálogo, curso ativo, questão, respostas até o instante do filtro e denúncias.
 * @returns A questão para resolver.
 */
export function toQuestionToSolve(input: {
  catalog: StudyCatalog
  /** O curso ativo, para a disciplina do edital; `null`, a do sistema. */
  courseId?: string | null
  question: Question
  answers: readonly QuestionAnswer[] | undefined
  reports: readonly QuestionReport[]
}): QuestionToSolve {
  const { catalog, question } = input
  const topics = indexTopics(catalog.topics)
  const scheme = buildDisciplineScheme(catalog, input.courseId ?? null)
  const trail = (topicId: string, subtopicId: string | null) => {
    const topic = topics.get(topicId)
    const discipline = scheme.disciplineOf(topicId)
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

/** O que as opções dos filtros precisam (§3.14). */
export interface FilterOptionsInput {
  catalog: StudyCatalog
  /** O curso ativo, ou `null` sem curso: o catálogo inteiro (§2.3). */
  courseId: string | null
  /** Com curso, "Meu curso" (o padrão) ou "Todas as questões" (§3.16). */
  scope?: QuestionScope
  /** Os filtros em uso; sem eles, as contagens são as do curso. */
  filters?: QuestionFilters
  /** As respostas do aluno até o instante do filtro (§3.3), para a situação. */
  answers?: AnswersByQuestion
}

/**
 * As opções dos filtros no curso, com a contagem de faceta de cada uma
 * (§3.1 e §3.14; ADR 0002, adendo de 2026-12-16): a lista é sempre a do
 * curso (as opções com questão nele), e cada opção conta as questões que
 * passam em todos os outros filtros em uso, ignorando o filtro dela; a
 * contagem pode ser 0. A questão em vários assuntos conta em cada assunto e
 * subassunto dela, e uma vez só na disciplina (cursos e recorte, §4.4).
 * Com curso, as disciplinas são as do edital, e disciplinas, assuntos e
 * subassuntos seguem a ordem do edital (§3.15); sem curso, a da
 * classificação. Bancas e formatos,
 * a alfabética; anos, do mais recente ao mais antigo; a situação, a ordem do
 * painel. O recorte de assuntos por disciplina e de subassuntos por assunto
 * é da tela (§3.10 e §3.13). Em "Todas as questões", as opções do catálogo
 * inteiro, como sem curso; a resposta diz o curso e o escopo que respondeu
 * (§3.16): sem curso, sempre `all`.
 *
 * @param input - Catálogo, curso, escopo, filtros em uso e respostas.
 * @returns As opções.
 */
export function buildFilterOptions(input: FilterOptionsInput): QuestionFilterOptions {
  const { catalog, filters = {}, answers = new Map() } = input
  const courseId = sliceCourseId(input.courseId, input.scope)
  const questions = catalog.questions.filter((question) => isInScope(question, courseId))
  const scheme = buildDisciplineScheme(catalog, courseId)
  // As opções que existem no curso: as que têm questão nele, sem filtro.
  const inCourse = countFacets(questions, filterReaders({}, { scheme, answers }))
  const facets = countFacets(questions, filterReaders(filters, { scheme, answers }))
  const countOf = (key: QuestionFilterKey, id: string) => facets[key].get(id) ?? 0
  const alphabetical = (key: QuestionFilterKey) =>
    [...inCourse[key].keys()]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .map((id) => ({ id, count: countOf(key, id) }))
  // As disciplinas da tela que têm questão no recorte, pelos assuntos das questões.
  const disciplines = new Map<string, SchemeDiscipline>()
  for (const question of questions) {
    for (const topicId of question.topicIds) {
      const discipline = scheme.disciplineOf(topicId)
      if (discipline && inCourse.disciplineIds.has(discipline.id)) {
        disciplines.set(discipline.id, discipline)
      }
    }
  }
  const byScheme = (a: { id: string }, b: { id: string }) => scheme.compareTopics(a.id, b.id)

  return {
    courseId: input.courseId,
    scope: courseId === null ? 'all' : 'course',
    total: questions.length,
    disciplines: [...disciplines.values()]
      .sort((a, b) => a.order - b.order)
      .map((discipline) => ({
        id: discipline.id,
        name: discipline.name,
        count: countOf('disciplineIds', discipline.id),
      })),
    topics: catalog.topics
      .filter((topic) => topic.parentId === null && inCourse.topicIds.has(topic.id))
      .sort(byScheme)
      .map((topic) => ({
        id: topic.id,
        disciplineId: scheme.disciplineOf(topic.id)?.id ?? topic.disciplineId,
        name: topic.name,
        count: countOf('topicIds', topic.id),
      })),
    // O subassunto segue o assunto dele, e depois a própria ordem.
    subtopics: catalog.topics
      .filter((topic) => topic.parentId !== null && inCourse.subtopicIds.has(topic.id))
      .sort(byScheme)
      .map((topic) => ({
        id: topic.id,
        topicId: topic.parentId ?? '',
        name: topic.name,
        count: countOf('subtopicIds', topic.id),
      })),
    origins: (['past_exam', 'original'] as const)
      .filter((id) => inCourse.origins.has(id))
      .map((id) => ({ id, count: countOf('origins', id) })),
    boards: alphabetical('boards'),
    years: [...inCourse.years.keys()]
      .sort((a, b) => b.localeCompare(a))
      .map((id) => ({ id, count: countOf('years', id) })),
    difficulties: (['easy', 'medium', 'hard'] as const)
      .filter((id) => inCourse.difficulties.has(id))
      .map((id) => ({ id, count: countOf('difficulties', id) })),
    formats: alphabetical('formats'),
    statuses: QUESTION_STATUSES.map((id) => ({ id, count: countOf('statuses', id) })),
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
