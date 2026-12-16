// React
import { useEffect, useState } from 'react'

// Constants
import { TIMER_TICK_MS } from '../constants/mock-exams.constants'

// Lib
import { remainingMs } from '../lib/mock-exam-session.lib'

/**
 * O tempo que falta até o prazo, de segundo em segundo (regras de Simulados,
 * §4.5). O prazo é do servidor: o relógio só mostra.
 *
 * @param expiresAt - O prazo.
 * @returns Os milissegundos que faltam.
 */
export function useCountdown(expiresAt: string): number {
  const [left, setLeft] = useState(() => remainingMs(expiresAt, Date.now()))

  useEffect(() => {
    const tick = () => setLeft(remainingMs(expiresAt, Date.now()))
    tick()
    const timer = window.setInterval(tick, TIMER_TICK_MS)
    return () => window.clearInterval(timer)
  }, [expiresAt])

  return left
}
