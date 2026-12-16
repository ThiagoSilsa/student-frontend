/**
 * As chaves de consulta do aluno que mais de uma camada usa.
 *
 * Toda consulta recortada pelo curso começa por `courseScope(courseId)`: a
 * troca de curso invalida `COURSE_SCOPE_KEY` de uma vez, e a chave nova faz as
 * telas abertas buscarem o novo recorte (ADR 0002, adendo de 2026-12-14).
 */
export const COURSE_SCOPE_KEY = ['course'] as const

/**
 * O lugar do curso na chave quando o aluno não tem curso: as consultas sem
 * curso ficam em `['course', 'none', ...]`, sob o mesmo prefixo, para escolher
 * ou remover cursos marcá-las como velhas junto com as do curso (ADR 0002,
 * adendo do aluno sem curso). Nunca colide com um id, que é um UUID.
 */
export const NO_COURSE_SCOPE = 'none'

export const studentQueryKeys = {
  /** `GET /me`: o aluno, os cursos dele e o curso ativo. */
  me: ['me'] as const,
  /** `GET /me/courses`: os cursos do aluno, com o tamanho do conteúdo. */
  myCourses: ['me', 'courses'] as const,
  /** `GET /courses`: o catálogo de cursos. */
  courseCatalog: ['courses'] as const,
  /**
   * O começo da chave de toda consulta recortada pelo curso; sem curso
   * (`null`), o catálogo inteiro, em `['course', 'none']`.
   */
  courseScope: (courseId: string | null) =>
    [...COURSE_SCOPE_KEY, courseId ?? NO_COURSE_SCOPE] as const,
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
   * janela (ADR 0005, adendo do resumo em shared). O conteúdo é global, mas o
   * nome da disciplina é o do edital do curso ativo (ADR 0002, adendo D66):
   * a chave fica no recorte do curso.
   */
  summary: (courseId: string | null, summaryId: string) =>
    [...studentQueryKeys.courseScope(courseId), 'summaries', summaryId] as const,
}
