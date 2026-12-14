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

/** Lê a tecla como atalho, ou `null` quando ela não é atalho. */
export type ShortcutReader = (event: KeyboardEvent) => QuestionShortcut | null

/**
 * Liga os atalhos de teclado da resolução (regras de Questões, §4.6).
 *
 * Quem tem teclas próprias (o quiz de classificar, os flashcards) passa o
 * leitor delas e devolve os atalhos no mesmo formato: as exceções de campo de
 * texto e de janela aberta continuam valendo (regras de Quiz, §5.4; regras de
 * Flashcards, §5.4).
 *
 * @param enabled - Se há uma questão na tela.
 * @param onShortcut - O que fazer com cada atalho.
 * @param read - O leitor das teclas; o padrão é o de Questões.
 */
export function useQuestionShortcuts(
  enabled: boolean,
  onShortcut: (shortcut: QuestionShortcut) => void,
  read: ShortcutReader = readQuestionShortcut,
) {
  // As funções mais recentes, sem religar o ouvinte a cada renderização.
  const handler = useRef(onShortcut)
  const reader = useRef(read)
  useEffect(() => {
    handler.current = onShortcut
    reader.current = read
  })

  useEffect(() => {
    if (!enabled) return
    const listen = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      const shortcut = reader.current(event)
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
