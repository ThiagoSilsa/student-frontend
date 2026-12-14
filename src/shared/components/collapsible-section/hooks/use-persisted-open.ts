// Shared hooks
import { usePersistedBoolean } from '#/shared/hooks/use-persisted-boolean'

// Types
import type { PersistedOpenState } from '../types/collapsible-section.types'

/**
 * Se a seção está aberta: a escolha guardada da pessoa ou, sem ela, o padrão
 * (`usePersistedBoolean`).
 *
 * Uma seção que abre quando há o que fazer (a fila com itens) abre quando os
 * dados chegam, até a pessoa escolher. Sem chave (o usuário ainda não é
 * conhecido), a escolha vale só na tela e não é gravada.
 *
 * @param storageKey - Onde guardar a escolha; ausente, não guarda.
 * @param defaultOpen - Se abre sem escolha guardada.
 * @returns Se está aberta e como abrir ou fechar.
 */
export function usePersistedOpen(
  storageKey: string | undefined,
  defaultOpen: boolean,
): PersistedOpenState {
  const { value, setValue } = usePersistedBoolean(storageKey, defaultOpen)
  return { open: value, setOpen: setValue }
}
