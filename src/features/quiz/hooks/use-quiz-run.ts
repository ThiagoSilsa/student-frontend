// React
import { useCallback, useRef, useState } from 'react'

// Shared components
import { useQuestionShortcuts } from '#/shared/components/question-view'
import type { QuestionShortcut } from '#/shared/components/question-view'

// Hooks
import { useAnswerQuizItem } from './use-answer-quiz-item'

// Lib
import {
  advanceRun,
  canConfirm,
  currentItemId,
  currentOptions,
  currentRecord,
  cutOption,
  itemsForMode,
  recordAnswer,
  selectOption,
  startQuizRun,
} from '../lib/quiz-run.lib'
import type { QuizRun, RunMode, RunRecord } from '../lib/quiz-run.lib'
import { readChoiceShortcut, readClassifyShortcut } from '../lib/quiz-shortcuts.lib'

// Types
import type { QuizDetail } from '../types/quiz.types'

/**
 * A rodada do quiz na página (regras de Quiz, §4.4, §5 e §7): começar,
 * marcar, cortar, confirmar, seguir, encerrar e o resultado (§5.6). A rodada é estado da página:
 * a busca nova do quiz depois de cada resposta não a muda (§5.5).
 *
 * O estado também mora numa ref: o atalho pode disparar antes de a tela se
 * refazer, e precisa ler a rodada em vigor.
 *
 * @param detail - O quiz.
 * @returns A rodada, o resultado e as ações.
 */
export function useQuizRun(detail: QuizDetail) {
  const [run, setRun] = useState<QuizRun | null>(null)
  const [result, setResult] = useState<RunRecord[] | null>(null)
  const runRef = useRef<QuizRun | null>(null)
  const sending = useRef(false)
  // Cada rodada ganha um número; a correção que chega de uma rodada antiga
  // não entra na nova (o mesmo item pode abrir as duas).
  const runToken = useRef(0)
  const sentToken = useRef(0)

  const updateRun = useCallback((next: QuizRun | null) => {
    runRef.current = next
    setRun(next)
  }, [])

  const answer = useAnswerQuizItem(detail.id, (correction) => {
    const current = runRef.current
    if (!current || sentToken.current !== runToken.current) return
    updateRun(recordAnswer(current, { itemId: correction.itemId, correction }))
  })

  /** Começa uma rodada com estes itens (§4.4 e §7, "Refazer os erros"). */
  const startWith = (itemIds: readonly string[]) => {
    if (itemIds.length === 0) return
    runToken.current += 1
    setResult(null)
    updateRun(startQuizRun(detail, itemIds))
  }

  /** §4.3 e §4.4: todos, os erros pendentes ou um grupo. */
  const start = (mode: RunMode) => startWith(itemsForMode(detail, mode))

  /**
   * §5.6: muda a marcação ou os cortes do item na tela. Nada muda com a
   * resposta a caminho nem depois da correção.
   */
  const changeDraft = (index: number, change: typeof selectOption) => {
    const current = runRef.current
    if (!current || sending.current) return
    const options = currentOptions(detail, current)
    const value = options[index]
    if (value === undefined) return
    const following = change(current, value, options)
    if (following !== current) updateRun(following)
  }

  /** §5.6: marca a resposta (de novo, desmarca). */
  const select = (index: number) => changeDraft(index, selectOption)

  /** §5.6: corta a resposta (de novo, desfaz). */
  const cut = (index: number) => changeDraft(index, cutOption)

  /** §5.6: confirma a marcada; a correção vem do servidor, uma vez. */
  const confirm = () => {
    const current = runRef.current
    const itemId = current ? currentItemId(current) : undefined
    const value = current?.draft.selected
    if (!current || itemId === undefined || !value || !canConfirm(current) || sending.current) {
      return
    }
    sending.current = true
    sentToken.current = runToken.current
    answer.mutate(
      { itemId, answer: value },
      {
        onSettled: () => {
          sending.current = false
        },
      },
    )
  }

  /**
   * §5.3: encerra; com resposta, mostra o resultado; sem, volta à apresentação.
   * Com uma resposta a caminho, espera: o resultado precisa contá-la.
   */
  const finish = () => {
    const current = runRef.current
    if (current && sending.current && !currentRecord(current)) return
    setResult(current && current.records.length > 0 ? current.records : null)
    updateRun(null)
  }

  /** §5.3: o próximo item, ou o resultado depois do último. */
  const next = () => {
    const current = runRef.current
    if (!current || !currentRecord(current)) return
    const following = advanceRun(current)
    if (following) updateRun(following)
    else finish()
  }

  /** §7: "Voltar ao quiz". */
  const backToOverview = () => {
    setResult(null)
    updateRun(null)
  }

  // §5.7: as teclas da rodada, as de Questões.
  const onShortcut = (shortcut: QuestionShortcut) => {
    const current = runRef.current
    if (!current) return
    if (shortcut.kind === 'select') select(shortcut.index)
    else if (shortcut.kind === 'cut') cut(shortcut.index)
    else if (shortcut.kind === 'enter') {
      if (currentRecord(current)) next()
      else confirm()
    }
  }
  useQuestionShortcuts(
    run !== null,
    onShortcut,
    detail.kind === 'classify'
      ? readClassifyShortcut(detail.lists.map((list) => list.key))
      : readChoiceShortcut,
  )

  return {
    run,
    result,
    isSending: answer.isPending,
    start,
    startWith,
    select,
    cut,
    confirm,
    next,
    finish,
    backToOverview,
  }
}
