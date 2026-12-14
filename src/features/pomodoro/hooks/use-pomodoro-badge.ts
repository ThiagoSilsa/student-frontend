// Hooks
import { useNow } from './use-now'
import { usePomodoro } from './use-pomodoro'

// Lib
import { formatPomodoroClock, isPomodoroActive, remainingMs } from '../lib/pomodoro.lib'

/** O que o botão flutuante mostra do Pomodoro (regras do Pomodoro, §2.3). */
export interface PomodoroBadge {
  /** Contando ou pausado: o botão mostra o tempo no lugar do ícone. */
  active: boolean
  running: boolean
  /** O que falta, `mm:ss`. */
  clock: string
  /** Numa pausa, o botão fica verde. */
  isBreak: boolean
}

/**
 * O contador do botão flutuante.
 *
 * @returns O tempo que falta e a cor da etapa.
 */
export function usePomodoroBadge(): PomodoroBadge {
  const { state } = usePomodoro()
  const running = state.status === 'running'
  const now = useNow(running, 1000)
  return {
    active: isPomodoroActive(state),
    running,
    clock: formatPomodoroClock(remainingMs(state, now)),
    isBreak: state.phase !== 'focus',
  }
}
