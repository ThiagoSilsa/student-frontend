// React
import { useEffect, useState } from 'react'

/**
 * O instante atual, refeito a cada intervalo enquanto `active`: o relógio
 * do Pomodoro na tela (regras do Pomodoro, §3.5).
 *
 * @param active - Se o relógio está andando.
 * @param intervalMs - De quanto em quanto tempo refazer.
 * @returns O instante, em ms.
 */
export function useNow(active: boolean, intervalMs = 500): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setNow(Date.now())
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [active, intervalMs])

  return now
}
