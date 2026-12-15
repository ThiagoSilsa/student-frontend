/*
  O caminho de uma rota recortada pelo curso (ADR 0002, adendo do aluno sem
  curso): com curso, o `courseId` vai na consulta; sem curso, não vai, e a
  rota responde sobre o catálogo inteiro (regras de cursos e recorte, §3.4).
*/

/**
 * Monta o caminho com o curso, quando há, e os outros parâmetros, na ordem.
 *
 * @param path - O caminho, sem consulta.
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param params - Os outros parâmetros; os `undefined` ficam de fora.
 * @returns O caminho, com `?` só quando há consulta.
 */
export function courseScopedPath(
  path: string,
  courseId: string | null,
  params: Record<string, string | undefined> = {},
): string {
  const query = new URLSearchParams()
  if (courseId !== null) query.set('courseId', courseId)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, value)
  }
  const text = query.toString()
  return text ? `${path}?${text}` : path
}
