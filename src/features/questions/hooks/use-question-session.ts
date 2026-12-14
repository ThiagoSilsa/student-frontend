// React
import { useEffect, useRef, useState } from 'react'

// Hooks
import { useQuestionShortcuts } from '#/shared/components/question-view'
import { useAnswerQuestion } from './use-answer-question'
import { useQuestionSolver } from './use-question-solver'

// Lib
import { clampPosition, indexInChunk } from '../lib/question-navigation.lib'
import { canAnswer } from '../lib/question-solver.lib'

// Constants
import { QUESTION_CHUNK_SIZE } from '../constants/questions.constants'

// Types
import type { QuestionShortcut } from '#/shared/components/question-view'
import type { QuestionTab } from '../types/questions-components.types'
import type { QuestionList, QuestionListScope } from '../types/questions.types'

/** O que a resolução precisa saber da página. */
type QuestionSessionInput = {
  /** O recorte: o curso com os filtros, ou o caderno. */
  scope: QuestionListScope | null
  /** O bloco da lista que contém a posição pedida. */
  list: QuestionList | undefined
  /** A posição pedida no endereço. */
  requestedPosition: number | undefined
  setPosition: (position: number) => void
}

/**
 * A resolução de uma questão por vez (regras de Questões, §4 a §8), igual em
 * Questões e no caderno (§4.8): a posição, o estado de cada questão nesta
 * visita, a aba, o responder (com a origem e o caderno), a navegação e os
 * atalhos de teclado.
 *
 * @param input - O recorte, o bloco da lista e a posição.
 * @returns O que a tela mostra e as ações.
 */
export function useQuestionSession({
  scope,
  list,
  requestedPosition,
  setPosition,
}: QuestionSessionInput) {
  const solver = useQuestionSolver()
  const [tab, setTab] = useState<QuestionTab>('solution')

  const total = list?.count
  const position = clampPosition(requestedPosition, total)
  const question = list?.data[indexInChunk(position, QUESTION_CHUNK_SIZE)]
  const state = question ? solver.stateOf(question.id) : null
  const hasNext = total !== undefined && position < total
  const openQuestionId = useRef(question?.id)
  useEffect(() => {
    openQuestionId.current = question?.id
  })

  const answer = useAnswerQuestion((variables, result) => {
    solver.answered(variables.questionId, {
      choiceIndex: variables.choiceIndex,
      correct: result.answer.correct,
      correction: result.correction,
    })
    // A resposta que chega depois de o aluno passar adiante não mexe na aba
    // da questão nova.
    if (openQuestionId.current === variables.questionId) setTab('solution')
  })

  // A posição além do fim do recorte volta para a última (§4.1).
  useEffect(() => {
    if (total !== undefined && requestedPosition !== undefined && requestedPosition !== position) {
      setPosition(position)
    }
  }, [total, requestedPosition, position, setPosition])

  const go = (target: number) => {
    if (total === undefined || target < 1 || target > total || target === position) return
    setTab('solution')
    setPosition(target)
  }

  const submit = () => {
    if (!question || !state || !canAnswer(state) || state.selected === null || answer.isPending) {
      return
    }
    answer.mutate(
      scope?.kind === 'notebook'
        ? {
            questionId: question.id,
            choiceIndex: state.selected,
            origin: 'notebook',
            notebookId: scope.notebookId,
          }
        : { questionId: question.id, choiceIndex: state.selected, origin: 'questions' },
    )
  }

  useQuestionShortcuts(Boolean(question), (shortcut: QuestionShortcut) => {
    if (!question || !state) return
    const count = question.alternatives.length
    if (shortcut.kind === 'select' && !answer.isPending)
      solver.select(question.id, shortcut.index, count)
    if (shortcut.kind === 'cut' && !answer.isPending) solver.cut(question.id, shortcut.index, count)
    if (shortcut.kind === 'next') go(position + 1)
    if (shortcut.kind === 'previous') go(position - 1)
    if (shortcut.kind === 'enter') {
      if (state.answered) go(position + 1)
      else submit()
    }
  })

  return {
    total,
    position,
    question,
    state,
    hasNext,
    tab,
    setTab,
    isSending: answer.isPending,
    go,
    submit,
    select: (index: number) => {
      if (question) solver.select(question.id, index, question.alternatives.length)
    },
    cut: (index: number) => {
      if (question) solver.cut(question.id, index, question.alternatives.length)
    },
  }
}

/** O que a resolução devolve à tela. */
export type QuestionSession = ReturnType<typeof useQuestionSession>
