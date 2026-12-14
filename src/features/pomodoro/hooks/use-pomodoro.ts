// React
import { useCallback, useMemo, useSyncExternalStore } from 'react'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Lib
import {
  initialPomodoroState,
  pausePomodoro,
  resetPomodoro,
  selectPomodoroPhase,
  skipPomodoro,
  startPomodoro,
  updatePomodoroSettings,
} from '../lib/pomodoro.lib'
import {
  pomodoroStorageKey,
  readPomodoroState,
  subscribePomodoro,
  updatePomodoroState,
} from '../lib/pomodoro.store'
import { requestNotificationPermission } from '../lib/pomodoro-alerts'

// Types
import type { PomodoroPhase, PomodoroSettings, PomodoroState } from '../types/pomodoro.types'

/** O Pomodoro de antes de o navegador responder (renderização no servidor). */
const SERVER_SNAPSHOT = initialPomodoroState()

/**
 * A chave do Pomodoro da conta logada (regras do Pomodoro, §3.7).
 *
 * @returns A chave.
 */
export function usePomodoroKey(): string {
  const { user } = useAuth()
  return pomodoroStorageKey(user?.id ?? 'anonimo')
}

export interface PomodoroActions {
  start: () => void
  pause: () => void
  reset: () => void
  skip: () => void
  selectPhase: (phase: PomodoroPhase) => void
  updateSettings: (patch: Partial<PomodoroSettings>) => void
}

/**
 * O Pomodoro da conta logada e os controles (regras do Pomodoro, §3.2).
 *
 * @returns O estado e as ações.
 */
export function usePomodoro(): { state: PomodoroState; actions: PomodoroActions } {
  const key = usePomodoroKey()
  const getSnapshot = useCallback(() => readPomodoroState(key), [key])
  const state = useSyncExternalStore(subscribePomodoro, getSnapshot, () => SERVER_SNAPSHOT)

  const actions = useMemo<PomodoroActions>(() => {
    const apply = (update: (current: PomodoroState) => PomodoroState) =>
      updatePomodoroState(key, update)
    return {
      start: () => {
        const current = readPomodoroState(key)
        // §3.6: o pedido sai no clique de Iniciar de um foco, uma vez.
        if (current.phase === 'focus' && !current.notificationAsked) {
          void requestNotificationPermission()
          apply((value) => ({ ...value, notificationAsked: true }))
        }
        apply((value) => startPomodoro(value, Date.now()))
      },
      pause: () => apply((value) => pausePomodoro(value, Date.now())),
      reset: () => apply(resetPomodoro),
      skip: () => apply(skipPomodoro),
      selectPhase: (phase) => apply((value) => selectPomodoroPhase(value, phase)),
      updateSettings: (patch) => apply((value) => updatePomodoroSettings(value, patch)),
    }
  }, [key])

  return { state, actions }
}
