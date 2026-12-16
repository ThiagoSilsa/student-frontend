// React
import { useCallback, useEffect, useState } from 'react'

// Hooks
import { useQuestionShortcuts } from '#/shared/components/question-view'
import { useAnswerQuestion } from './use-answer-question'
import { useQuestionList } from './use-question-list'
import { useQuestionSolver } from './use-question-solver'

// Lib
import {
  clampPage,
  nextQuestionOnPage,
  pageAfterResize,
  pageCountOf,
  pageOfPosition,
  pageRangeOf,
  resolveActiveQuestion,
} from '../lib/question-paging.lib'
import { canAnswer } from '../lib/question-solver.lib'

// Constants
import { DEFAULT_QUESTION_PAGE_SIZE } from '../constants/questions.constants'

// Types
import type { QuestionShortcut } from '#/shared/components/question-view'
import type { QuestionTab } from '../types/questions-components.types'
import type {
  QuestionListScope,
  QuestionPaging,
  QuestionPagingSearch,
  QuestionToSolve,
} from '../types/questions.types'

/** O que a página de questões precisa saber da tela. */
type QuestionPageInput = {
  /** O recorte: o curso com os filtros, ou o caderno. */
  scope: QuestionListScope | null
  /** O instante em que os filtros foram aplicados (regras de Questões, §3.3). */
  statusAt: string
  /** A página, o tamanho e a posição do endereço (§3.8). */
  paging: QuestionPagingSearch
  setPaging: (paging: QuestionPaging) => void
}

/** Para onde a tela rola: o começo da lista ou o cartão de uma questão. */
export type QuestionScrollRequest = { target: 'top' } | { target: 'question'; questionId: string }

/**
 * Uma página de questões (regras de Questões, §3.8 e §4.10 a §4.13), igual em
 * Questões e no caderno (§4.8): a página e o tamanho, o estado de cada
 * questão nesta visita (marcar, cortar, responder, a aba aberta), a questão
 * ativa e os atalhos de teclado sobre ela.
 *
 * @param input - O recorte, o instante e a página do endereço.
 * @returns O que a tela mostra e as ações.
 */
export function useQuestionPage({ scope, statusAt, paging, setPaging }: QuestionPageInput) {
  const solver = useQuestionSolver()
  const [tabs, setTabs] = useState<ReadonlyMap<string, QuestionTab | null>>(() => new Map())
  const [sending, setSending] = useState<ReadonlySet<string>>(() => new Set())
  const [chosenId, setChosenId] = useState<string | null>(null)
  const [scrollRequest, setScrollRequest] = useState<QuestionScrollRequest | null>(null)

  const pageSize = paging.pageSize ?? DEFAULT_QUESTION_PAGE_SIZE
  // §3.8: o link com a posição abre a página dela.
  const requestedPage =
    paging.position !== undefined
      ? pageOfPosition(paging.position, pageSize)
      : clampPage(paging.page, undefined)
  const list = useQuestionList({ scope, statusAt, page: requestedPage, pageSize })
  const total = list.data?.count
  const pageCount = total === undefined ? undefined : pageCountOf(total, pageSize)
  const page = clampPage(requestedPage, pageCount)
  // Ao trocar de página, a anterior fica como reserva (o total e a navegação
  // não somem), mas as questões só aparecem quando a página nova chega.
  const ready = list.data !== undefined && !list.isPlaceholderData && page === requestedPage
  const questions: QuestionToSolve[] = ready ? (list.data?.data ?? []) : []
  const ids = questions.map((question) => question.id)
  const activeId = resolveActiveQuestion(ids, chosenId)
  const activeQuestion = questions.find((question) => question.id === activeId)

  // A página além da última abre a última (§3.8).
  useEffect(() => {
    if (total !== undefined && requestedPage !== page) setPaging({ page, pageSize })
  }, [total, requestedPage, page, pageSize, setPaging])

  // §3.8: a questão do link fica ativa e à vista, e a posição sai do endereço.
  const position = paging.position
  const positionId =
    ready && position !== undefined ? (questions[(position - 1) % pageSize]?.id ?? null) : null
  useEffect(() => {
    if (!ready || position === undefined) return
    if (positionId) {
      setChosenId(positionId)
      setScrollRequest({ target: 'question', questionId: positionId })
    }
    setPaging({ page, pageSize })
  }, [ready, position, positionId, page, pageSize, setPaging])

  const setTab = useCallback((questionId: string, tab: QuestionTab | null) => {
    setTabs((current) => new Map(current).set(questionId, tab))
  }, [])

  // A questão deixa de estar "a caminho" assim que a correção chega ou o
  // envio falha, sem esperar as consultas que a resposta refaz.
  const doneSending = useCallback((questionId: string) => {
    setSending((current) => {
      if (!current.has(questionId)) return current
      const next = new Set(current)
      next.delete(questionId)
      return next
    })
  }, [])

  const answer = useAnswerQuestion(
    (variables, result) => {
      solver.answered(variables.questionId, {
        choiceIndex: variables.choiceIndex,
        correct: result.answer.correct,
        correction: result.correction,
      })
      // §4.13: responder abre o Gabarito daquela questão.
      setTab(variables.questionId, 'solution')
      doneSending(variables.questionId)
    },
    (variables) => doneSending(variables.questionId),
  )

  const goPage = (target: number) => {
    if (pageCount === undefined || target < 1 || target > pageCount || target === page) return
    setChosenId(null)
    setScrollRequest({ target: 'top' })
    setPaging({ page: target, pageSize })
  }

  const setPageSize = (size: number) => {
    if (size === pageSize) return
    setChosenId(null)
    setScrollRequest({ target: 'top' })
    setPaging({ page: pageAfterResize(page, pageSize, size), pageSize: size })
  }

  const isSending = (questionId: string) => sending.has(questionId)

  const submit = (question: QuestionToSolve) => {
    const state = solver.stateOf(question.id)
    if (!canAnswer(state) || state.selected === null || sending.has(question.id)) return
    setSending((current) => new Set(current).add(question.id))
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

  const select = (question: QuestionToSolve, index: number) => {
    if (!sending.has(question.id)) solver.select(question.id, index, question.alternatives.length)
  }

  const cut = (question: QuestionToSolve, index: number) => {
    if (!sending.has(question.id)) solver.cut(question.id, index, question.alternatives.length)
  }

  // §4.11: o Enter na questão respondida passa à seguinte da página; na
  // última, à próxima página.
  const advance = () => {
    const next = nextQuestionOnPage(ids, activeId)
    if (next) {
      setChosenId(next)
      setScrollRequest({ target: 'question', questionId: next })
    } else {
      goPage(page + 1)
    }
  }

  // §4.11: os atalhos agem sobre a questão ativa.
  useQuestionShortcuts(questions.length > 0, (shortcut: QuestionShortcut) => {
    if (shortcut.kind === 'next') return goPage(page + 1)
    if (shortcut.kind === 'previous') return goPage(page - 1)
    if (!activeQuestion) return
    if (shortcut.kind === 'select') select(activeQuestion, shortcut.index)
    if (shortcut.kind === 'cut') cut(activeQuestion, shortcut.index)
    if (shortcut.kind === 'enter') {
      if (solver.stateOf(activeQuestion.id).answered) advance()
      else submit(activeQuestion)
    }
  })

  return {
    list,
    total,
    page,
    pageSize,
    pageCount,
    range: total === undefined ? null : pageRangeOf(page, pageSize, total),
    ready,
    questions,
    activeId,
    activate: setChosenId,
    stateOf: solver.stateOf,
    tabOf: (questionId: string) => tabs.get(questionId) ?? null,
    setTab,
    isSending,
    select,
    cut,
    submit,
    goPage,
    setPageSize,
    scrollRequest,
    scrollDone: () => setScrollRequest(null),
  }
}

/** O que a página de questões devolve à tela. */
export type QuestionPageState = ReturnType<typeof useQuestionPage>
