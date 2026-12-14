import type { CascadeSectionStatus } from '../types/cascade-accordion.types'

/**
 * Deriva o estado visual de uma etapa da cascata: `done` se concluída;
 * `current` se é a etapa aberta no momento; senão `pending`.
 *
 * @param id - Identificador da etapa.
 * @param openSection - Etapa aberta no momento (ou null).
 * @param done - Se a etapa está concluída.
 */
export function sectionStatus<TId extends string>(
  id: TId,
  openSection: TId | null,
  done: boolean,
): CascadeSectionStatus {
  if (done) return 'done'
  return openSection === id ? 'current' : 'pending'
}
