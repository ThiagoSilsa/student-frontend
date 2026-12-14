// Constants
import { COPIED_FEEDBACK_MS } from '../constants/copy-button.constants'

// Types
import type { LastCopy } from '../types/copy-button.types'

/**
 * A última cópia feita por um botão de copiar, de qualquer tela. A área de
 * transferência guarda um texto só, então só um botão mostra o ✓: copiar a
 * URL e logo depois o token tira o ✓ da URL.
 */
let lastCopy: LastCopy | null = null
let timer: ReturnType<typeof setTimeout> | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) listener()
}

/**
 * Assina as mudanças da última cópia, no formato do `useSyncExternalStore`.
 *
 * @param listener Chamado a cada cópia e quando o ✓ some.
 * @returns A função que cancela a assinatura.
 */
export function subscribeLastCopy(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** @returns A última cópia, ou `null` quando o ✓ já sumiu. */
export function getLastCopy(): LastCopy | null {
  return lastCopy
}

/**
 * Registra a cópia de um botão. O ✓ some 2 s depois da última cópia: um
 * clique seguido reinicia a contagem.
 *
 * @param owner Quem copiou (o `useId` do botão).
 * @param value O texto copiado.
 * @param durationMs Quanto tempo o ✓ fica. @default COPIED_FEEDBACK_MS
 */
export function markCopied(owner: string, value: string, durationMs = COPIED_FEEDBACK_MS): void {
  lastCopy = { owner, value }
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    lastCopy = null
    timer = null
    notify()
  }, durationMs)
  notify()
}

/**
 * O ✓ é deste botão: foi ele quem copiou por último, e o texto dele ainda é o
 * copiado (se o texto mudou, o novo não foi copiado).
 *
 * @param last A última cópia.
 * @param owner O botão.
 * @param value O texto de agora do botão.
 */
export function isCopiedBy(last: LastCopy | null, owner: string, value: string): boolean {
  return last !== null && last.owner === owner && last.value === value
}
