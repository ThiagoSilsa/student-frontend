// Types
import type { StudyCatalog, Topic } from '#/shared/types/study-catalog.types'
import type { QuestionClassification } from '#/shared/lib/question-topics.lib'

/*
  As disciplinas que a tela mostra (regras de cursos e recorte, §5.18;
  decisão D66 do plano; ADR 0002, adendo D66). A classificação do conteúdo
  é uma só (§4.1): cada assunto tem uma disciplina do sistema. Com curso, a
  tela agrupa pelas seções do edital do curso ativo: cada seção é uma
  disciplina, com o nome, o nome curto e a ordem do edital, e os assuntos na
  ordem em que a seção os lista; o subassunto segue o pai. Sem curso, vale a
  disciplina do sistema.

  Toda rota de mock que agrupa ou nomeia disciplina passa por aqui: é a
  especificação da conta no `student-backend`.
*/

/** A parte do catálogo que a conta lê. */
export type SyllabusCatalog = Pick<StudyCatalog, 'disciplines' | 'topics' | 'courses'>

/** Uma disciplina como a tela a mostra. */
export type SchemeDiscipline = {
  /** Com curso, o id da seção do edital; sem curso, ou fora do edital, o da disciplina do sistema. */
  id: string
  name: string
  shortName: string
  /** A posição na lista: a do edital; fora do edital, depois de todas as seções. */
  order: number
  /**
   * Com curso, se o assunto ficou fora do edital e a disciplina é a do
   * sistema (§5.18); sem curso, sempre falso.
   */
  outOfSyllabus: boolean
}

/** A vista das disciplinas para um curso, ou sem curso. */
export interface DisciplineScheme {
  /** O curso da vista, ou `null` sem curso (também quando o curso não existe). */
  courseId: string | null
  /**
   * A disciplina de um assunto ou subassunto na tela.
   *
   * @param topicId - O assunto ou o subassunto.
   * @returns A disciplina, ou `null` para um assunto que o catálogo não tem.
   */
  disciplineOf: (topicId: string) => SchemeDiscipline | null
  /**
   * Se o edital do curso cobra o assunto (o subassunto, pelo pai). Sem curso,
   * todo assunto conhecido está "no edital": não há recorte.
   *
   * @param topicId - O assunto ou o subassunto.
   * @returns Se está no edital.
   */
  isInSyllabus: (topicId: string) => boolean
  /**
   * As disciplinas de uma questão: a de cada assunto, sem repetir, na ordem
   * dos assuntos (cursos e recorte, §4.4). A primeira é a do principal.
   *
   * @param question - A questão.
   * @returns Os ids das disciplinas na tela.
   */
  questionDisciplineIds: (question: QuestionClassification) => string[]
  /**
   * A ordem de dois assuntos ou subassuntos na tela: pela disciplina, depois
   * pela posição do assunto na seção do edital (sem curso, a ordem da
   * classificação); o subassunto vem logo depois do pai, na ordem dele.
   *
   * @param a - Um assunto.
   * @param b - O outro.
   * @returns Negativo quando `a` vem antes.
   */
  compareTopics: (a: string, b: string) => number
  /**
   * Uma disciplina do sistema na vista: com curso, depois das seções e
   * marcada fora do edital; sem curso, como é.
   *
   * @param disciplineId - A disciplina do sistema.
   * @returns A disciplina, ou `null` quando o catálogo não a tem.
   */
  systemDisciplineOf: (disciplineId: string) => SchemeDiscipline | null
}

/** A posição do assunto fora do edital vem depois de qualquer posição de seção. */
const OUT_OF_SYLLABUS_RANK = 1_000_000

/**
 * A vista das disciplinas de um curso, ou do sistema sem curso (§5.18).
 *
 * @param catalog - Disciplinas, assuntos e cursos.
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @returns A vista.
 */
export function buildDisciplineScheme(
  catalog: SyllabusCatalog,
  courseId: string | null,
): DisciplineScheme {
  const topics = new Map<string, Topic>(catalog.topics.map((topic) => [topic.id, topic]))
  const systemDisciplines = new Map(catalog.disciplines.map((item) => [item.id, item]))
  const course = courseId ? catalog.courses.find((item) => item.id === courseId) : undefined
  const sections = course ? [...course.syllabus].sort((a, b) => a.order - b.order) : []

  /** O assunto pai do subassunto, ou o próprio assunto. */
  const rootOf = (topicId: string): Topic | undefined => {
    const topic = topics.get(topicId)
    return topic?.parentId ? (topics.get(topic.parentId) ?? topic) : topic
  }

  // Assunto → seção que o cobre e a posição dele na seção (a primeira seção, se o edital repetir).
  // O edital que lista um subassunto cobre o assunto pai dele, que é quem leva a seção.
  const placeOf = new Map<string, { discipline: SchemeDiscipline; rank: number }>()
  sections.forEach((section, sectionIndex) => {
    const discipline: SchemeDiscipline = {
      id: section.id,
      name: section.name,
      shortName: section.shortName,
      order: sectionIndex + 1,
      outOfSyllabus: false,
    }
    section.topics.forEach(({ topicId }, topicIndex) => {
      const rootId = rootOf(topicId)?.id ?? topicId
      if (!placeOf.has(rootId)) placeOf.set(rootId, { discipline, rank: topicIndex + 1 })
    })
  })

  /** A disciplina do sistema, depois das seções quando há curso. */
  const systemDisciplineOf = (disciplineId: string): SchemeDiscipline | null => {
    const discipline = systemDisciplines.get(disciplineId)
    if (!discipline) return null
    return {
      id: discipline.id,
      name: discipline.name,
      shortName: discipline.shortName,
      order: sections.length + discipline.order,
      outOfSyllabus: course !== undefined,
    }
  }

  const disciplineOf = (topicId: string): SchemeDiscipline | null => {
    const root = rootOf(topicId)
    if (!root) return null
    return placeOf.get(root.id)?.discipline ?? systemDisciplineOf(root.disciplineId)
  }

  /** A posição do assunto (pai) dentro da disciplina. */
  const rootRank = (root: Topic): number => {
    if (!course) return root.order
    return placeOf.get(root.id)?.rank ?? OUT_OF_SYLLABUS_RANK + root.order
  }

  return {
    courseId: course ? course.id : null,
    disciplineOf,
    systemDisciplineOf,
    isInSyllabus: (topicId) => {
      const root = rootOf(topicId)
      if (!root) return false
      return !course || placeOf.has(root.id)
    },
    questionDisciplineIds: (question) => {
      const ids = question.topicIds.flatMap((id) => {
        const discipline = disciplineOf(id)
        return discipline ? [discipline.id] : []
      })
      return [...new Set(ids)]
    },
    compareTopics: (a, b) => {
      const left = topics.get(a)
      const right = topics.get(b)
      const leftRoot = rootOf(a)
      const rightRoot = rootOf(b)
      // O assunto que o catálogo não tem vai para o fim, numa ordem fixa.
      const leftKnown = !!left && !!leftRoot
      const rightKnown = !!right && !!rightRoot
      if (!leftKnown || !rightKnown) {
        return Number(!leftKnown) - Number(!rightKnown) || a.localeCompare(b)
      }
      const byDiscipline = (disciplineOf(a)?.order ?? 0) - (disciplineOf(b)?.order ?? 0)
      if (byDiscipline !== 0) return byDiscipline
      const byRoot = rootRank(leftRoot) - rootRank(rightRoot) || leftRoot.order - rightRoot.order
      if (byRoot !== 0) return byRoot
      // O mesmo pai: o assunto antes dos subassuntos, e estes na ordem deles.
      const depth = (left.parentId ? 1 : 0) - (right.parentId ? 1 : 0)
      return depth || left.order - right.order || a.localeCompare(b)
    },
  }
}

/**
 * A disciplina na tela de um item que guarda a própria disciplina do sistema
 * e uma lista de assuntos, como o quiz (regras de Quiz, §2.8): com curso, a
 * seção do edital que cobra o primeiro assunto (o principal); sem curso, ou
 * com o assunto fora do edital, a disciplina do sistema do item.
 *
 * @param scheme - A vista do curso.
 * @param item - A disciplina do sistema e os assuntos do item.
 * @returns A disciplina, ou `null` quando nem o catálogo a tem.
 */
export function itemDisciplineOf(
  scheme: DisciplineScheme,
  item: { disciplineId: string; topicIds: readonly string[] },
): SchemeDiscipline | null {
  const main = item.topicIds.length > 0 ? scheme.disciplineOf(item.topicIds[0]) : null
  if (scheme.courseId !== null && main && !main.outOfSyllabus) return main
  return scheme.systemDisciplineOf(item.disciplineId)
}

/**
 * As disciplinas na ordem da tela, a partir dos assuntos que aparecem: cada
 * disciplina uma vez, com os assuntos dela na ordem da tela (§5.18).
 *
 * @param scheme - A vista do curso.
 * @param topicIds - Os assuntos que aparecem, em qualquer ordem.
 * @returns As disciplinas, cada uma com os assuntos dela.
 */
export function groupTopicsByDiscipline(
  scheme: DisciplineScheme,
  topicIds: Iterable<string>,
): { discipline: SchemeDiscipline; topicIds: string[] }[] {
  const groups = new Map<string, { discipline: SchemeDiscipline; topicIds: string[] }>()
  for (const topicId of new Set(topicIds)) {
    const discipline = scheme.disciplineOf(topicId)
    if (!discipline) continue
    const group = groups.get(discipline.id) ?? { discipline, topicIds: [] }
    group.topicIds.push(topicId)
    groups.set(discipline.id, group)
  }
  return [...groups.values()]
    .sort((a, b) => a.discipline.order - b.discipline.order)
    .map((group) => ({ ...group, topicIds: group.topicIds.sort(scheme.compareTopics) }))
}
