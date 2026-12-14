/*
  O que a página de Questões decide sobre os cadernos (regras de Questões,
  §3.7; regras de Cadernos, §2.4 e §3.1).
*/

/** Se o "Criar caderno" pode criar com o recorte atual. */
export type NotebookCreationCheck = 'ok' | 'loading' | 'empty' | 'too-many'

/**
 * Se os filtros em uso dão um caderno (§3.7): o recorte tem de ter ao menos
 * uma questão e no máximo o limite do caderno.
 *
 * @param total - Quantas questões os filtros trazem, quando a lista responder.
 * @param max - O limite de questões do caderno.
 * @returns O resultado da conferência.
 */
export function notebookCreationCheck(
  total: number | undefined,
  max: number,
): NotebookCreationCheck {
  if (total === undefined) return 'loading'
  if (total === 0) return 'empty'
  return total > max ? 'too-many' : 'ok'
}
