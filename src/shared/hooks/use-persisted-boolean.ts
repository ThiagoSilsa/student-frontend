// React
import { useCallback, useEffect, useState } from 'react'

// Shared lib
import { readBooleanPreference, writeBooleanPreference } from '#/shared/lib/boolean-preference.lib'

// Types
import type {
  PersistedBooleanOptions,
  PersistedBooleanState,
} from '#/shared/types/persisted-boolean.types'

/** A escolha lida para uma chave: lida uma vez, e não a cada render. */
type StoredChoice = {
  key: string | undefined
  choice: boolean | null
  /** A escolha foi feita sem chave, e ainda não foi gravada. */
  unsaved: boolean
}

/** Lê a escolha guardada numa chave; sem chave, não há escolha. */
const readChoice = (key: string | undefined): StoredChoice => ({
  key,
  choice: key ? readBooleanPreference(key) : null,
  unsaved: false,
})

/**
 * Um sim ou não guardado no navegador por chave: a escolha guardada ou, sem
 * ela, o padrão.
 *
 * O navegador é lido uma vez por chave, e trocar de chave (outra pessoa) lê de
 * novo. O padrão é olhado a cada render, para quem o calcula pelos dados. Sem
 * chave (o usuário ainda não é conhecido), a escolha vale só na tela; com
 * `keepChoiceBeforeKey`, ela também é gravada quando a chave chega.
 *
 * @param storageKey - Onde guardar a escolha; ausente, não guarda.
 * @param defaultValue - O valor sem escolha guardada.
 * @param options - Se a escolha feita antes da chave fica para ela.
 * @returns O valor e como trocá-lo.
 */
export function usePersistedBoolean(
  storageKey: string | undefined,
  defaultValue: boolean,
  { keepChoiceBeforeKey = false }: PersistedBooleanOptions = {},
): PersistedBooleanState {
  const [stored, setStored] = useState(() => readChoice(storageKey))

  // Outra chave: lê a escolha dela uma vez (estado derivado, ajustado no render).
  let current = stored
  if (stored.key !== storageKey) {
    const carries = keepChoiceBeforeKey && stored.key === undefined && stored.unsaved
    current = carries ? { ...stored, key: storageKey } : readChoice(storageKey)
    setStored(current)
  }

  const { key, choice, unsaved } = current
  useEffect(() => {
    if (unsaved && key && choice !== null) writeBooleanPreference(key, choice)
  }, [choice, key, unsaved])

  const setValue = useCallback(
    (value: boolean) => {
      setStored({ key: storageKey, choice: value, unsaved: !storageKey })
      if (storageKey) writeBooleanPreference(storageKey, value)
    },
    [storageKey],
  )

  return { value: choice ?? defaultValue, setValue }
}
