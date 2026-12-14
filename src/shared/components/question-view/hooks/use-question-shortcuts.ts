// React
import { useEffect, useRef } from 'react'

// Constants
import { ALTERNATIVE_DATA_ATTRIBUTE } from '../constants/question-view.constants'

// Lib
import { readQuestionShortcut, shouldIgnoreShortcut } from '../lib/question-shortcuts.lib'

// Types
import type { QuestionShortcut } from '../lib/question-shortcuts.lib'

/** Uma janela aberta (denúncia, confirmação): os atalhos esperam ela fechar. */
const OPEN_DIALOG = '[role="dialog"], [role="alertdialog"]'

/**
 * Liga os atalhos de teclado da resolução (regras de Questões, §4.6).
 *
 * @param enabled - Se há uma questão na tela.
 * @param onShortcut - O que fazer com cada atalho.
 */
export function useQuestionShortcuts(
  enabled: boolean,
  onShortcut: (shortcut: QuestionShortcut) => void,
) {
  // A função mais recente, sem religar o ouvinte a cada renderização.
  const handler = useRef(onShortcut)
  useEffect(() => {
    handler.current = onShortcut
  })

  useEffect(() => {
    if (!enabled) return
    const listen = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      const shortcut = readQuestionShortcut(event)
      if (!shortcut) return
      if (document.querySelector(OPEN_DIALOG)) return
      const active = document.activeElement
      const target =
        active instanceof HTMLElement
          ? {
              tagName: active.tagName,
              isContentEditable: active.isContentEditable,
              role: active.getAttribute('role'),
              isAlternative: active.hasAttribute(ALTERNATIVE_DATA_ATTRIBUTE),
            }
          : null
      if (shouldIgnoreShortcut(shortcut, target)) return
      event.preventDefault()
      handler.current(shortcut)
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [enabled])
}
