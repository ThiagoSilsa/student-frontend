import { describe, expect, it } from 'vitest'

import {
  DEFAULT_POMODORO_SETTINGS,
  clampSetting,
  completePomodoro,
  formatPomodoroClock,
  initialPomodoroState,
  isPomodoroActive,
  pausePomodoro,
  pomodoroCyclePosition,
  remainingMs,
  resetPomodoro,
  selectPomodoroPhase,
  skipPomodoro,
  startPomodoro,
  updatePomodoroSettings,
} from './pomodoro.lib'

import type { PomodoroState } from '../types/pomodoro.types'

const MIN = 60_000
const T0 = 1_000_000

/** Conclui a etapa atual: inicia e chega ao fim. */
function finish(state: PomodoroState): PomodoroState {
  const running = startPomodoro(state, T0)
  return completePomodoro(running, T0 + running.remainingMs).state
}

describe('estado inicial', () => {
  it('começa no foco de 25 minutos, parado (regras do Pomodoro, §3.1)', () => {
    const state = initialPomodoroState()
    expect(state.phase).toBe('focus')
    expect(state.status).toBe('idle')
    expect(state.remainingMs).toBe(25 * MIN)
    expect(isPomodoroActive(state)).toBe(false)
  })
})

describe('iniciar, pausar e continuar (§3.2)', () => {
  it('conta pelo instante de fim e congela o que falta ao pausar', () => {
    const running = startPomodoro(initialPomodoroState(), T0)
    expect(running.endsAt).toBe(T0 + 25 * MIN)
    expect(remainingMs(running, T0 + 10 * MIN)).toBe(15 * MIN)

    const paused = pausePomodoro(running, T0 + 10 * MIN)
    expect(paused.status).toBe('paused')
    expect(remainingMs(paused, T0 + 60 * MIN)).toBe(15 * MIN)

    const resumed = startPomodoro(paused, T0 + 60 * MIN)
    expect(resumed.endsAt).toBe(T0 + 75 * MIN)
    expect(isPomodoroActive(resumed)).toBe(true)
  })

  it('reinicia a etapa no tempo cheio, parada', () => {
    const paused = pausePomodoro(startPomodoro(initialPomodoroState(), T0), T0 + MIN)
    const reset = resetPomodoro(paused)
    expect(reset.status).toBe('idle')
    expect(reset.remainingMs).toBe(25 * MIN)
  })
})

describe('ciclos (§3.1)', () => {
  it('alterna foco e pausa curta, e dá a pausa longa a cada 4 focos', () => {
    let state = initialPomodoroState()
    const phases: string[] = []
    for (let step = 0; step < 9; step += 1) {
      state = finish(state)
      phases.push(state.phase)
    }
    expect(phases).toEqual([
      'short-break',
      'focus',
      'short-break',
      'focus',
      'short-break',
      'focus',
      'long-break',
      'focus',
      'short-break',
    ])
    expect(state.completedFocuses).toBe(1)
  })

  it('mostra em que foco do ciclo o aluno está', () => {
    let state = initialPomodoroState()
    expect(pomodoroCyclePosition(state)).toEqual({ current: 1, total: 4 })
    state = finish(finish(state))
    expect(pomodoroCyclePosition(state)).toEqual({ current: 2, total: 4 })
  })

  it('passa para a etapa seguinte parada, sem começar sozinha (§3.3)', () => {
    const state = finish(initialPomodoroState())
    expect(state.status).toBe('idle')
    expect(state.remainingMs).toBe(5 * MIN)
  })
})

describe('completePomodoro (§3.3)', () => {
  it('não conclui antes do fim e é idempotente depois', () => {
    const running = startPomodoro(initialPomodoroState(), T0)
    expect(completePomodoro(running, T0 + MIN).completed).toBeNull()

    const done = completePomodoro(running, T0 + 25 * MIN)
    expect(done.completed).toBe('focus')
    expect(completePomodoro(done.state, T0 + 30 * MIN).completed).toBeNull()
  })
})

describe('pular e escolher a etapa (§3.2)', () => {
  it('pular um foco não conta como foco concluído', () => {
    const skipped = skipPomodoro(startPomodoro(initialPomodoroState(), T0))
    expect(skipped.phase).toBe('short-break')
    expect(skipped.status).toBe('idle')
    expect(skipped.completedFocuses).toBe(0)
  })

  it('pular a pausa longa recomeça o ciclo', () => {
    const state = selectPomodoroPhase(
      { ...initialPomodoroState(), completedFocuses: 4 },
      'long-break',
    )
    expect(skipPomodoro(state)).toMatchObject({ phase: 'focus', completedFocuses: 0 })
  })

  it('a aba para o tempo e mantém a contagem de focos', () => {
    const state = { ...startPomodoro(initialPomodoroState(), T0), completedFocuses: 2 }
    const chosen = selectPomodoroPhase(state, 'long-break')
    expect(chosen).toMatchObject({ phase: 'long-break', status: 'idle', completedFocuses: 2 })
    expect(chosen.remainingMs).toBe(15 * MIN)
  })
})

describe('ajuste dos tempos (§3.4)', () => {
  it('vale na hora para a etapa parada no tempo cheio', () => {
    const state = updatePomodoroSettings(initialPomodoroState(), { focusMinutes: 50 })
    expect(state.remainingMs).toBe(50 * MIN)
  })

  it('não muda a etapa em andamento', () => {
    const running = startPomodoro(initialPomodoroState(), T0)
    const updated = updatePomodoroSettings(running, { focusMinutes: 50 })
    expect(updated.endsAt).toBe(running.endsAt)
    expect(updated.settings.focusMinutes).toBe(50)
  })

  it('prende os valores nos limites', () => {
    const state = updatePomodoroSettings(initialPomodoroState(), {
      focusMinutes: 500,
      shortBreakMinutes: 0,
      focusesBeforeLongBreak: 3.6,
    })
    expect(state.settings).toEqual({
      ...DEFAULT_POMODORO_SETTINGS,
      focusMinutes: 90,
      shortBreakMinutes: 1,
      focusesBeforeLongBreak: 4,
    })
    expect(clampSetting(Number.NaN, { min: 1, max: 5 })).toBe(1)
  })
})

describe('formatPomodoroClock', () => {
  it('mostra mm:ss, arredondando o segundo para cima', () => {
    expect(formatPomodoroClock(25 * MIN)).toBe('25:00')
    expect(formatPomodoroClock(61_001)).toBe('01:02')
    expect(formatPomodoroClock(0)).toBe('00:00')
  })
})
