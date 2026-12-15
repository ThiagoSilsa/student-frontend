/**
 * As chaves de consulta do aluno que mais de uma camada usa.
 *
 * Toda consulta recortada pelo curso começa por `courseScope(courseId)`: a
 * troca de curso invalida `COURSE_SCOPE_KEY` de uma vez, e a chave nova faz as
 * telas abertas buscarem o novo recorte (ADR 0002, adendo de 2026-12-14).
 */
export const COURSE_SCOPE_KEY = ['course'] as const

export const studentQueryKeys = {
  /** `GET /me`: o aluno, os cursos dele e o curso ativo. */
  me: ['me'] as const,
  /** `GET /me/courses`: os cursos do aluno, com o tamanho do conteúdo. */
  myCourses: ['me', 'courses'] as const,
  /** `GET /courses`: o catálogo de cursos. */
  courseCatalog: ['courses'] as const,
  /** O começo da chave de toda consulta recortada pelo curso. */
  courseScope: (courseId: string) => [...COURSE_SCOPE_KEY, courseId] as const,
  /**
   * `GET /notebooks`: os cadernos são globais, fora do recorte do curso, e
   * Cadernos e Questões usam as mesmas chaves (ADR 0004).
   */
  notebooks: ['notebooks'] as const,
  /** A lista de cadernos, toda ou só a de um tipo (`custom`, `weekly_errors`). */
  notebookList: (kind: string = 'all') => ['notebooks', 'list', kind] as const,
  /** Um caderno e o que depende dele (as questões para resolver). */
  notebook: (notebookId: string) => ['notebooks', notebookId] as const,
  /**
   * `GET /learn/summaries/:id`: o resumo que a correção da questão abre numa
   * janela. O conteúdo é global, fora do recorte do curso (ADR 0005, adendo
   * do resumo em shared).
   */
  summary: (summaryId: string) => ['summaries', summaryId] as const,
}
