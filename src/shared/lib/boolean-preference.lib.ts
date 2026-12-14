/**
 * Preferências de sim/não guardadas no navegador (`localStorage`): painel
 * aberto ou fechado, barra lateral expandida e afins. A chave é de quem chama
 * e deve levar o usuário, para pessoas no mesmo navegador não dividirem a
 * escolha.
 *
 * Tudo é tolerante: sem `window` (servidor), em aba anônima ou com a cota
 * cheia, ler devolve nulo e gravar não faz nada.
 */

/**
 * Lê uma preferência de sim/não.
 *
 * @param storageKey - A chave no `localStorage`.
 * @returns `true`, `false`, ou nulo sem valor guardado, com valor inválido ou
 * sem armazenamento no navegador.
 */
export function readBooleanPreference(storageKey: string): boolean | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(storageKey)
    if (raw === 'true') return true
    if (raw === 'false') return false
    return null
  } catch {
    return null
  }
}

/**
 * Guarda uma preferência de sim/não.
 *
 * @param storageKey - A chave no `localStorage`.
 * @param value - O valor.
 */
export function writeBooleanPreference(storageKey: string, value: boolean): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(storageKey, String(value))
  } catch {
    // Navegador sem armazenamento (aba anônima, cota): a escolha vale só nesta tela.
  }
}
