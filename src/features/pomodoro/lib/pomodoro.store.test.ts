import { afterEach, describe, expect, it, vi } from 'vitest'

import { initialPomodoroState, startPomodoro } from './pomodoro.lib'
import {
  pomodoroStorageKey,
  readPomodoroState,
  resetPomodoroStore,
  subscribePomodoro,
  updatePomodoroState,
  writePomodoroState,
} from './pomodoro.store'

const KEY = pomodoroStorageKey('aluno-1')

afterEach(() => {
  window.localStorage.clear()
  resetPomodoroStore()
})

describe('pomodoro.store', () => {
  it('separa o Pomodoro por conta (regras do Pomodoro, §3.7)', () => {
    expect(KEY).toBe('student.pomodoro.aluno-1')
    writePomodoroState(KEY, startPomodoro(initialPomodoroState(), 1000))

    expect(readPomodoroState(KEY).status).toBe('running')
    expect(readPomodoroState(pomodoroStorageKey('aluno-2')).status).toBe('idle')
  })

  it('devolve a mesma referência enquanto nada muda', () => {
    expect(readPomodoroState(KEY)).toBe(readPomodoroState(KEY))
  })

  it('vê o que outra aba gravou (§3.5)', () => {
    readPomodoroState(KEY)
    window.localStorage.setItem(KEY, JSON.stringify(startPomodoro(initialPomodoroState(), 5)))

    expect(readPomodoroState(KEY).endsAt).toBe(5 + 25 * 60_000)
  })

  it('volta ao inicial com um formato antigo ou quebrado', () => {
    window.localStorage.setItem(KEY, JSON.stringify({ version: 0 }))
    expect(readPomodoroState(KEY)).toEqual(initialPomodoroState())

    window.localStorage.setItem(KEY, '{quebrado')
    expect(readPomodoroState(KEY)).toEqual(initialPomodoroState())
  })

  it('avisa quem assina, nesta aba e no evento de outra', () => {
    const listener = vi.fn()
    const unsubscribe = subscribePomodoro(listener)

    updatePomodoroState(KEY, (state) => startPomodoro(state, 0))
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }))
    window.dispatchEvent(new StorageEvent('storage', { key: 'outra.chave' }))
    unsubscribe()
    updatePomodoroState(KEY, (state) => ({ ...state, notificationAsked: true }))

    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('não grava quando a transição não muda nada', () => {
    const listener = vi.fn()
    const unsubscribe = subscribePomodoro(listener)

    updatePomodoroState(KEY, (state) => state)
    unsubscribe()

    expect(listener).not.toHaveBeenCalled()
  })
})
