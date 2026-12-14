// React
import { useCallback } from 'react'

// Shared hooks
import { usePersistedBoolean } from '#/shared/hooks/use-persisted-boolean'

// Types
import type { ViewPreference, ViewToggleValue } from '../types/view-toggle.types'

/**
 * Cards ou lista numa listagem, com a escolha guardada no navegador por
 * usuário (`<prefixo>-<usuário>`): quem prefere uma forma não precisa trocar a
 * cada visita, e pessoas no mesmo navegador não dividem a escolha.
 *
 * A sessão pode chegar depois da primeira renderização. Quando o usuário muda,
 * a preferência é relida dele, para não ficar presa no padrão; a troca feita
 * antes de a sessão chegar fica, e é gravada quando ela chega
 * (`keepChoiceBeforeKey`). Sem sessão, a troca vale só na tela.
 *
 * @param storagePrefix Começo da chave no `localStorage`, um por tela
 * @param userId Usuário logado, dono da preferência
 * @param defaultView A forma de quem nunca escolheu
 * @returns A visualização atual e como trocá-la
 */
export function useViewPreference(
  storagePrefix: string,
  userId: string | undefined,
  defaultView: ViewToggleValue,
): ViewPreference {
  const { value: isList, setValue: setIsList } = usePersistedBoolean(
    userId ? `${storagePrefix}-${userId}` : undefined,
    defaultView === 'list',
    { keepChoiceBeforeKey: true },
  )

  const setView = useCallback((view: ViewToggleValue) => setIsList(view === 'list'), [setIsList])

  return { view: isList ? 'list' : 'grid', setView }
}
