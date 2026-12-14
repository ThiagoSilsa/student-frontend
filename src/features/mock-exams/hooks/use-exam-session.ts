// React
import { useCallback, useRef, useState } from 'react'

// TanStack Query
import { useMutation, useQueryClient } from '@tanstack/react-query'

// External libraries
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

// Services
import mockExamsService from '../services/mock-exams.service'

// Components
import { useQuestionShortcuts } from '#/shared/components/question-view'

// Constants
import { apiErrorKeyMap } from '#/shared/enum/api-error-key'
import { mockExamQueryKeys } from '../constants/mock-exams-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey, getKnownAPIErrorKey } from '#/shared/lib/api-error'
import { countMarked, toggleChoice, toggleCut } from '../lib/mock-exam-session.lib'

// Types
import type { ChoiceMap } from '../lib/mock-exam-session.lib'
import type { AttemptView, SavedChoice } from '../types/mock-exams.types'

/** A tentativa já entregue, pelo tempo: a tela busca o resultado. */
const DELIVERED_KEY = apiErrorKeyMap.TENTATIVA_ENTREGUE

/**
 * A prova em andamento (regras de Simulados, §4): a questão aberta, marcar
 * (salvo na hora), cortar (só nesta visita), os atalhos e a entrega.
 *
 * @param attempt - A tentativa em andamento.
 * @returns O estado e as ações da prova.
 */
export function useExamSession(attempt: AttemptView) {
  const { t } = useTranslation('mockExams')
  const { t: tCommon } = useTranslation('common')
  const queryClient = useQueryClient()
  const attemptKey = mockExamQueryKeys.attempt(attempt.id)
  const questionIds = attempt.questions.map((question) => question.id)
  const total = attempt.questions.length

  const [position, setPosition] = useState(1)
  // A posição na hora da tecla: atalhos seguidos não podem cair na questão anterior.
  const positionRef = useRef(1)
  const [choices, setChoices] = useState<ChoiceMap>(() =>
    Object.fromEntries(attempt.questions.map((question) => [question.id, question.choiceIndex])),
  )
  const [cuts, setCuts] = useState<Readonly<Record<string, readonly number[]>>>({})
  const [confirming, setConfirming] = useState(false)

  // A marcação mais recente, já na hora da tecla, e as que não salvaram (§9:
  // tenta de novo na próxima mudança).
  const latest = useRef(choices)
  const unsaved = useRef(new Set<string>())

  const refreshAttempt = useCallback(async () => {
    await queryClient.invalidateQueries({ refetchType: 'none' })
    await queryClient.invalidateQueries({ queryKey: attemptKey })
  }, [queryClient, attemptKey])

  const save = useMutation({
    mutationFn: (choice: SavedChoice) => mockExamsService.saveChoice(attempt.id, choice),
    // Uma de cada vez, na ordem dos cliques: o servidor nunca fica com uma marcação velha.
    scope: { id: `mock-exam-save:${attempt.id}` },
    onSuccess: (saved) => unsaved.current.delete(saved.questionId),
    onError: (error, choice) => {
      if (getKnownAPIErrorKey(error) === DELIVERED_KEY) {
        void refreshAttempt()
        return
      }
      unsaved.current.add(choice.questionId)
      toast.warning(t('exam.save-failed'), { id: 'mock-exam-save' })
    },
  })

  const persist = useCallback(
    (questionId: string, choiceIndex: number | null) => {
      const retry = [...unsaved.current].filter((id) => id !== questionId)
      for (const id of retry)
        save.mutate({ questionId: id, choiceIndex: latest.current[id] ?? null })
      save.mutate({ questionId, choiceIndex })
    },
    [save],
  )

  const submit = useMutation({
    mutationFn: () =>
      mockExamsService.submit(
        attempt.id,
        questionIds.map((questionId) => ({
          questionId,
          choiceIndex: latest.current[questionId] ?? null,
        })),
      ),
    onSuccess: async (finished) => {
      setConfirming(false)
      // Início, Questões e Cadernos dependem das respostas: velhas, sem buscar agora.
      await queryClient.invalidateQueries({ refetchType: 'none' })
      queryClient.setQueryData(attemptKey, finished)
    },
    onError: (error) => {
      // Entregue em outra aba ou pelo tempo: a tela passa ao resultado.
      if (getKnownAPIErrorKey(error) === DELIVERED_KEY) {
        setConfirming(false)
        void refreshAttempt()
        return
      }
      toast.error(tCommon(getAPIErrorTranslationKey(error)))
    },
  })

  const question = attempt.questions[position - 1]
  const choice = question ? (choices[question.id] ?? null) : null
  const cut = question ? (cuts[question.id] ?? []) : []
  const questions = attempt.questions

  const select = useCallback(
    (index: number) => {
      const open = questions[positionRef.current - 1]
      if (!open || index >= open.alternatives.length) return
      const next = toggleChoice(latest.current[open.id] ?? null, index)
      latest.current = { ...latest.current, [open.id]: next }
      setChoices((previous) => ({ ...previous, [open.id]: next }))
      // Marcar uma cortada tira o corte dela.
      if (next !== null) {
        setCuts((previous) => ({
          ...previous,
          [open.id]: (previous[open.id] ?? []).filter((item) => item !== index),
        }))
      }
      persist(open.id, next)
    },
    [questions, persist],
  )

  const toggleCutAt = useCallback(
    (index: number) => {
      const open = questions[positionRef.current - 1]
      if (!open || index >= open.alternatives.length) return
      setCuts((previous) => ({
        ...previous,
        [open.id]: toggleCut(previous[open.id] ?? [], index),
      }))
      if ((latest.current[open.id] ?? null) === index) {
        latest.current = { ...latest.current, [open.id]: null }
        setChoices((previous) => ({ ...previous, [open.id]: null }))
        persist(open.id, null)
      }
    },
    [questions, persist],
  )

  const go = useCallback(
    (target: number) => {
      const next = Math.min(Math.max(1, target), total)
      positionRef.current = next
      setPosition(next)
    },
    [total],
  )

  useQuestionShortcuts(!submit.isPending, (shortcut) => {
    if (shortcut.kind === 'select') select(shortcut.index)
    else if (shortcut.kind === 'cut') toggleCutAt(shortcut.index)
    else if (shortcut.kind === 'previous') go(positionRef.current - 1)
    else go(positionRef.current + 1)
  })

  const marked = countMarked(questionIds, choices)

  return {
    position,
    total,
    question,
    choice,
    cut,
    choices,
    marked,
    blank: total - marked,
    select,
    toggleCut: toggleCutAt,
    go,
    confirming,
    setConfirming,
    submit: () => submit.mutate(),
    submitting: submit.isPending,
    refreshAttempt,
  }
}

/** O estado e as ações da prova. */
export type ExamSession = ReturnType<typeof useExamSession>
