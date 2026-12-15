// Types
import type { SummaryRef } from '#/shared/types/summary-content.types'
import type { Question, StudyCatalog } from '#/shared/types/study-catalog.types'

/*
  Os resumos de uma questão, para "Revisar o assunto no resumo" na correção
  (regras de Questões, §5.4; ADR 0005, adendo do resumo em shared). Questões
  e Simulados usam a mesma escolha; é a especificação do backend.
*/

/**
 * Os resumos da questão (§5.4): para cada assunto dela, o principal primeiro,
 * os resumos do assunto que correspondem a um subassunto da questão; sem
 * correspondência, os resumos do assunto. Na ordem do assunto, só os de
 * cursos do aluno, sem repetir; o aluno sem curso vê os de qualquer curso
 * (§2.3; regras de cursos e recorte, §3.4).
 *
 * @param question - A questão (os assuntos e os subassuntos).
 * @param catalog - Os resumos e a classificação.
 * @param courseIds - Os cursos do aluno, talvez nenhum.
 * @returns Os resumos, com o título e o nome do assunto.
 */
export function questionSummaryRefs(
  question: Pick<Question, 'topicIds' | 'subtopicIds'>,
  catalog: Pick<StudyCatalog, 'summaries' | 'topics'>,
  courseIds: readonly string[],
): SummaryRef[] {
  const topicNames = new Map(catalog.topics.map((topic) => [topic.id, topic.name]))
  const seen = new Set<string>()
  const inStudentCourses = (summary: { courseIds: readonly string[] }) =>
    courseIds.length === 0
      ? summary.courseIds.length > 0
      : summary.courseIds.some((id) => courseIds.includes(id))
  return question.topicIds.flatMap((topicId) => {
    const ofTopic = catalog.summaries
      .filter((summary) => summary.topicId === topicId && inStudentCourses(summary))
      .sort((a, b) => a.order - b.order)
    const matching = ofTopic.filter(
      (summary) => summary.subtopicId !== null && question.subtopicIds.includes(summary.subtopicId),
    )
    return (matching.length > 0 ? matching : ofTopic).flatMap((summary) => {
      if (seen.has(summary.id)) return []
      seen.add(summary.id)
      return [
        {
          id: summary.id,
          title: summary.title,
          topicName: topicNames.get(topicId) ?? summary.title,
        },
      ]
    })
  })
}
