// Utils
import { foldForComparison } from '#/shared/utils/normalize'

// Mocks
import { isInScope, isInStudentCourses } from '#/shared/mocks/demo-world'

// Lib
import { buildDisciplineScheme, groupTopicsByDiscipline } from '#/shared/lib/course-syllabus.lib'

// Types
import type { SummaryReview } from '#/shared/types/student-activity.types'
import type { SummaryView } from '#/shared/types/summary-content.types'
import type { MindMap, StudyCatalog, StudyPoint, Summary } from '#/shared/types/study-catalog.types'
import type {
  LearnIndex,
  LearnSearchResult,
  LearnSummary,
  LearnTopicView,
  SearchGroup,
  SearchPoint,
  SummaryPractice,
} from '../types/learn.types'

/*
  As contas das rotas do Aprendizado (regras de Aprendizado), em funções
  puras: o índice do curso, o assunto com os resumos e o mapa, a busca e o
  estado de revisado, que é o último registro de cada resumo (ADR 0005,
  decisão 3).
*/

/** O mínimo de letras da busca (§7.1). */
export const LEARN_SEARCH_MIN_LENGTH = 2

/** O máximo de pontos no resultado da busca (§7.2). */
export const LEARN_SEARCH_MAX_POINTS = 60

/** O estado de revisado de um resumo: o último registro (§5.2). */
export type ReviewState = { reviewed: boolean; reviewedAt: string }

/**
 * O estado de revisado de cada resumo, pelo último registro (§5.2).
 *
 * @param reviews - Os registros do aluno, em qualquer ordem.
 * @returns O último registro por id de resumo.
 */
export function latestSummaryReviews(reviews: readonly SummaryReview[]): Map<string, ReviewState> {
  const latest = new Map<string, ReviewState>()
  for (const review of [...reviews].sort((a, b) => a.reviewedAt.localeCompare(b.reviewedAt))) {
    latest.set(review.summaryId, { reviewed: review.reviewed, reviewedAt: review.reviewedAt })
  }
  return latest
}

/** Se o resumo está marcado como revisado. */
function isReviewed(latest: ReadonlyMap<string, ReviewState>, summaryId: string): boolean {
  return latest.get(summaryId)?.reviewed === true
}

/**
 * Os resumos e os mapas do curso (§2.1), ou de todo o catálogo sem curso (§2.6).
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso, ou `null` sem curso.
 * @returns Os resumos, na ordem do assunto, e os mapas.
 */
export function courseMaterial(
  catalog: StudyCatalog,
  courseId: string | null,
): { summaries: Summary[]; mindMaps: MindMap[] } {
  return {
    summaries: catalog.summaries
      .filter((summary) => isInScope(summary, courseId))
      .sort((a, b) => a.order - b.order),
    mindMaps: catalog.mindMaps.filter((map) => isInScope(map, courseId)),
  }
}

/**
 * O índice do curso: disciplinas e assuntos com resumo ou mapa, com os
 * revisados (§2.2). As disciplinas são as do edital do curso, com o nome e
 * a ordem dele, e os assuntos seguem a ordem do edital (§2.8; cursos e
 * recorte, §5.18).
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso.
 * @param reviews - Os registros de revisado do aluno.
 * @returns O índice.
 */
export function buildLearnIndex(
  catalog: StudyCatalog,
  courseId: string | null,
  reviews: readonly SummaryReview[],
): LearnIndex {
  const { summaries, mindMaps } = courseMaterial(catalog, courseId)
  const latest = latestSummaryReviews(reviews)
  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  const withMaterial = [...summaries, ...mindMaps]
    .map((item) => item.topicId)
    .filter((topicId) => topics.has(topicId))

  return {
    courseId,
    disciplines: groupTopicsByDiscipline(
      buildDisciplineScheme(catalog, courseId),
      withMaterial,
    ).map(({ discipline, topicIds }) => ({
      id: discipline.id,
      name: discipline.name,
      topics: topicIds.map((topicId) => {
        const own = summaries.filter((summary) => summary.topicId === topicId)
        return {
          id: topicId,
          name: topics.get(topicId)?.name ?? '',
          summaryCount: own.length,
          reviewedCount: own.filter((summary) => isReviewed(latest, summary.id)).length,
          hasMindMap: mindMaps.some((map) => map.topicId === topicId),
        }
      }),
    })),
  }
}

/**
 * Quantos pontos o resumo tem: os itens, as linhas das tabelas e as pegadinhas (§3.1).
 *
 * @param summary - O resumo.
 * @returns O número de pontos.
 */
export function countSummaryPoints(summary: Summary): number {
  const sections = summary.sections.reduce(
    (total, section) => total + (section.items?.length ?? 0) + (section.table?.rows.length ?? 0),
    0,
  )
  return sections + summary.pitfalls.length
}

/**
 * O que "Treinar este assunto" abre (§4): o subassunto do resumo quando ele
 * tem questões no curso; senão, o assunto inteiro.
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso, ou `null` sem curso.
 * @param summary - O resumo.
 * @returns O filtro e quantas questões entram.
 */
export function summaryPractice(
  catalog: StudyCatalog,
  courseId: string | null,
  summary: Summary,
): SummaryPractice {
  // A questão conta com o assunto entre os seus, principal ou não (§4); sem
  // curso, as do catálogo inteiro (§2.6).
  const inTopic = catalog.questions.filter(
    (question) => question.topicIds.includes(summary.topicId) && isInScope(question, courseId),
  )
  const { subtopicId } = summary
  const inSubtopic = subtopicId
    ? inTopic.filter((question) => question.subtopicIds.includes(subtopicId))
    : []
  return inSubtopic.length > 0
    ? { topicId: summary.topicId, subtopicId: summary.subtopicId, questionCount: inSubtopic.length }
    : { topicId: summary.topicId, subtopicId: null, questionCount: inTopic.length }
}

/**
 * O assunto aberto: os resumos do curso inteiros, com o revisado e o treino,
 * e o mapa, com o resumo a que cada ramo leva (§2.3, §3 e §6).
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso.
 * @param topicId - Assunto.
 * @param reviews - Os registros de revisado do aluno.
 * @returns O assunto, ou `null` quando o curso não tem material dele.
 */
export function buildTopicView(
  catalog: StudyCatalog,
  courseId: string | null,
  topicId: string,
  reviews: readonly SummaryReview[],
): LearnTopicView | null {
  const topic = catalog.topics.find((item) => item.id === topicId)
  // §2.8: a disciplina do edital do curso.
  const discipline = buildDisciplineScheme(catalog, courseId).disciplineOf(topicId)
  if (!topic || !discipline) return null
  const material = courseMaterial(catalog, courseId)
  const summaries = material.summaries.filter((summary) => summary.topicId === topicId)
  const map = material.mindMaps.find((item) => item.topicId === topicId) ?? null
  if (summaries.length === 0 && !map) return null

  const latest = latestSummaryReviews(reviews)
  const toSummary = (summary: Summary): LearnSummary => {
    const state = latest.get(summary.id)
    return {
      id: summary.id,
      order: summary.order,
      title: summary.title,
      articles: summary.articles,
      idea: summary.idea,
      sections: summary.sections,
      pitfalls: summary.pitfalls,
      mnemonic: summary.mnemonic,
      pointCount: countSummaryPoints(summary),
      review: state?.reviewed ? { reviewedAt: state.reviewedAt } : null,
      practice: summaryPractice(catalog, courseId, summary),
    }
  }

  return {
    id: topic.id,
    name: topic.name,
    disciplineName: discipline.name,
    summaries: summaries.map(toSummary),
    mindMap: map
      ? {
          center: map.center,
          subtitle: map.subtitle,
          // §6.3: o ramo leva ao resumo do curso cujo título é o assunto dele.
          branches: map.branches.map((branch) => ({
            ...branch,
            summaryId: summaries.find((summary) => summary.title === branch.subtopic)?.id ?? null,
          })),
        }
      : null,
  }
}

/** Os pontos de um resumo que a busca percorre, com o texto em que procura (§7.1). */
function searchablePoints(summary: Summary): { point: SearchPoint; haystack: string }[] {
  const fromItem = (item: StudyPoint, sectionTitle: string | null) => ({
    point: {
      text: item.text,
      article: item.article,
      excerpts: item.excerpts,
      doctrine: item.doctrine === true,
      example: item.example ?? null,
    },
    haystack: [item.text, sectionTitle ?? '', item.article ?? '', item.example ?? ''].join(' '),
  })

  const points = summary.sections.flatMap((section) => [
    ...(section.items ?? []).map((item) => fromItem(item, section.title)),
    ...(section.table?.rows ?? []).map((row) => {
      const text = `${section.title}: ${row.cells.join(' · ')}`
      return {
        point: {
          text,
          article: row.article,
          excerpts: row.excerpts,
          doctrine: false,
          example: null,
        },
        haystack: [text, row.article ?? ''].join(' '),
      }
    }),
  ])
  return [...points, ...summary.pitfalls.map((item) => fromItem(item, null))]
}

/**
 * A busca nos resumos do curso (§7): sem acento nem caixa, com o limite de
 * pontos. O negrito do texto não atrapalha a busca. Os resumos vêm na ordem
 * da lista: a das disciplinas e dos assuntos do edital (§2.8).
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso.
 * @param query - O termo, já com 2 letras ou mais.
 * @returns Os pontos encontrados, por resumo.
 */
export function searchSummaries(
  catalog: StudyCatalog,
  courseId: string | null,
  query: string,
): LearnSearchResult {
  const needle = foldForComparison(query)
  const topics = new Map(catalog.topics.map((topic) => [topic.id, topic]))
  const scheme = buildDisciplineScheme(catalog, courseId)
  const summaries = courseMaterial(catalog, courseId).summaries.sort(
    (a, b) => scheme.compareTopics(a.topicId, b.topicId) || a.order - b.order,
  )

  let total = 0
  let room = LEARN_SEARCH_MAX_POINTS
  const groups: SearchGroup[] = []
  for (const summary of summaries) {
    const found = searchablePoints(summary).filter(({ haystack }) =>
      foldForComparison(haystack.replace(/\*\*/g, '')).includes(needle),
    )
    total += found.length
    if (found.length === 0 || room === 0) continue
    const kept = found.slice(0, room)
    room -= kept.length
    groups.push({
      summaryId: summary.id,
      summaryTitle: summary.title,
      topicId: summary.topicId,
      topicName: topics.get(summary.topicId)?.name ?? '',
      points: kept.map(({ point }) => point),
    })
  }
  return { query, total, truncated: total > LEARN_SEARCH_MAX_POINTS, groups }
}

/**
 * Um resumo para ler fora do Aprendizado, na janela do gabarito (§3.6;
 * regras de Questões, §5.4): o corpo, o título, o assunto e a disciplina, sem
 * revisado e sem "Treinar". Só um resumo de um dos cursos do aluno; sem
 * curso, nenhum (§2.7, D65). Com o curso ativo, a disciplina é a do edital
 * dele (regras de Questões, §4.17; cursos e recorte, §5.18).
 *
 * @param catalog - O catálogo.
 * @param summaryId - O resumo.
 * @param courseIds - Os cursos do aluno, talvez nenhum.
 * @param courseId - O curso ativo, só para o nome da disciplina; `null`, a do sistema.
 * @returns O resumo, ou nulo fora dos cursos do aluno.
 */
export function buildSummaryView(
  catalog: StudyCatalog,
  summaryId: string,
  courseIds: readonly string[],
  courseId: string | null = null,
): SummaryView | null {
  const summary = catalog.summaries.find((item) => item.id === summaryId)
  if (!summary || !isInStudentCourses(summary, courseIds)) return null
  const topic = catalog.topics.find((item) => item.id === summary.topicId)
  const discipline = buildDisciplineScheme(catalog, courseId).disciplineOf(summary.topicId)
  return {
    id: summary.id,
    title: summary.title,
    articles: summary.articles,
    topicId: summary.topicId,
    topicName: topic?.name ?? summary.title,
    disciplineName: discipline?.name ?? summary.title,
    idea: summary.idea,
    sections: summary.sections,
    pitfalls: summary.pitfalls,
    mnemonic: summary.mnemonic,
  }
}
