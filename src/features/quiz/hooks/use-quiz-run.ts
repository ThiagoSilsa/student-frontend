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
  currentItemId,
  currentOptions,
  currentRecord,
  itemsForMode,
  recordAnswer,
  startQuizRun,
} from '../lib/quiz-run.lib'
import type { QuizRun, RunMode, RunRecord } from '../lib/quiz-run.lib'
import { readChoiceShortcut, readClassifyShortcut } from '../lib/quiz-shortcuts.lib'

// Types
import type { QuizDetail } from '../types/quiz.types'

/**
 * A rodada do quiz na página (regras de Quiz, §4.4, §5 e §7): começar,
 * responder, seguir, encerrar e o resultado. A rodada é estado da página:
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

  /** §5.2: responde o item na tela, uma vez. */
  const respond = (value: string) => {
    const current = runRef.current
    const itemId = current ? currentItemId(current) : undefined
    if (!current || itemId === undefined || currentRecord(current) || sending.current) return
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

  // §5.4: as teclas da rodada.
  const onShortcut = (shortcut: QuestionShortcut) => {
    const current = runRef.current
    if (!current) return
    if (shortcut.kind === 'select') {
      const value = currentOptions(detail, current)[shortcut.index]
      if (value !== undefined) respond(value)
    } else if (shortcut.kind === 'enter') {
      next()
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
    respond,
    next,
    finish,
    backToOverview,
  }
}
