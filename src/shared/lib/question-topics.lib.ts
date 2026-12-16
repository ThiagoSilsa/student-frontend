// Types
import type { Question, Topic } from '#/shared/types/study-catalog.types'

/*
  A questão em vários assuntos (regras de cursos e recorte, §4.4; decisão D35
  do plano; ADR 0002, adendo de 2026-12-15). A questão guarda as listas de
  assuntos e de subassuntos, com o principal primeiro; as disciplinas saem dos
  assuntos. Tudo o que lê o assunto da questão passa por aqui, para o
  principal e a lista inteira terem uma definição só.
*/

/** A parte da questão que diz a classificação. */
export type QuestionClassification = Pick<Question, 'topicIds' | 'subtopicIds'>

/** A classificação, por id, para achar o pai e a disciplina de cada assunto. */
export type TopicsById = ReadonlyMap<string, Pick<Topic, 'id' | 'disciplineId' | 'parentId'>>

/** Um par assunto e subassunto da questão (o subassunto pode faltar). */
export type QuestionTopicPair = { topicId: string; subtopicId: string | null }

/**
 * A classificação por id.
 *
 * @param topics - Os assuntos e subassuntos do catálogo.
 * @returns O mapa id → assunto.
 */
export function indexTopics(topics: readonly Topic[]): Map<string, Topic> {
  return new Map(topics.map((topic) => [topic.id, topic]))
}

/**
 * O assunto principal: o primeiro da lista (§4.4).
 *
 * @param question - A questão.
 * @returns O id do assunto principal.
 */
export function mainTopicId(question: QuestionClassification): string {
  return question.topicIds[0]
}

/**
 * O subassunto principal: o primeiro da lista cujo pai é o assunto principal
 * (§4.4). Sem ele, a questão não tem subassunto principal.
 *
 * @param question - A questão.
 * @param topicsById - A classificação.
 * @returns O id do subassunto principal, ou `null`.
 */
export function mainSubtopicId(
  question: QuestionClassification,
  topicsById: TopicsById,
): string | null {
  const main = mainTopicId(question)
  return question.subtopicIds.find((id) => topicsById.get(id)?.parentId === main) ?? null
}

/**
 * As disciplinas da questão: a de cada assunto, sem repetir, na ordem dos
 * assuntos (§4.4). A primeira é a do assunto principal.
 *
 * @param question - A questão.
 * @param topicsById - A classificação.
 * @returns Os ids das disciplinas.
 */
export function questionDisciplineIds(
  question: QuestionClassification,
  topicsById: TopicsById,
): string[] {
  const ids = question.topicIds.flatMap((id) => {
    const disciplineId = topicsById.get(id)?.disciplineId
    return disciplineId ? [disciplineId] : []
  })
  return [...new Set(ids)]
}

/**
 * Os pares assunto e subassunto da questão além do principal (regras de
 * Questões, §4.14): cada subassunto que não é o principal, com o assunto dele,
 * e cada assunto que não é o principal e não tem subassunto na lista, sozinho.
 * Na ordem dos assuntos e, dentro do assunto, na dos subassuntos.
 *
 * @param question - A questão.
 * @param topicsById - A classificação.
 * @returns Os pares, sem o principal.
 */
export function otherTopicPairs(
  question: QuestionClassification,
  topicsById: TopicsById,
): QuestionTopicPair[] {
  const main = mainTopicId(question)
  const mainSubtopic = mainSubtopicId(question, topicsById)
  return question.topicIds.flatMap<QuestionTopicPair>((topicId) => {
    const subtopics = question.subtopicIds.filter(
      (id) => topicsById.get(id)?.parentId === topicId && id !== mainSubtopic,
    )
    if (subtopics.length > 0) return subtopics.map((subtopicId) => ({ topicId, subtopicId }))
    // O principal sem outro subassunto já está na trilha.
    return topicId === main ? [] : [{ topicId, subtopicId: null }]
  })
}

/**
 * Se a questão tem algum dos assuntos (§4.4; regras de Questões, §3.9).
 *
 * @param question - A questão.
 * @param topicIds - Os assuntos procurados.
 * @returns Se algum dos assuntos dela está entre os procurados.
 */
export function hasAnyTopic(
  question: QuestionClassification,
  topicIds: ReadonlySet<string>,
): boolean {
  return question.topicIds.some((id) => topicIds.has(id))
}
