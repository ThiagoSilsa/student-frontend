// React
import { useEffect, useRef } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Timer } from 'lucide-react'

// Hooks
import { useCountdown } from '../hooks/use-countdown'

// Constants
import { TIME_UP_RETRY_MS } from '../constants/mock-exams.constants'

// Lib
import { cn } from '#/shared/lib/utils'
import { formatCountdown, isRunningOut } from '../lib/mock-exam-session.lib'

// Types
import type { ExamTimerProps } from '../types/mock-exams-components.types'

/**
 * O cronômetro (regras de Simulados, §4.5): o tempo que falta, em destaque nos
 * últimos 10 minutos. Ao zerar, pede o resultado: o servidor entrega a prova.
 */
export function ExamTimer({ expiresAt, onTimeUp }: ExamTimerProps) {
  const { t } = useTranslation('mockExams')
  const left = useCountdown(expiresAt)
  const timeUp = useRef(onTimeUp)
  useEffect(() => {
    timeUp.current = onTimeUp
  })

  // Zerado, pede o resultado e, enquanto a prova seguir aberta (relógio do
  // aparelho adiantado), pede de novo de tempos em tempos.
  const ended = left === 0
  useEffect(() => {
    if (!ended) return
    timeUp.current()
    const timer = window.setInterval(() => timeUp.current(), TIME_UP_RETRY_MS)
    return () => window.clearInterval(timer)
  }, [ended])

  const runningOut = isRunningOut(left)
  return (
    <p
      role="timer"
      aria-label={t('exam.time-left')}
      className={cn(
        'flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums',
        runningOut && 'border-destructive bg-destructive/10 text-destructive',
      )}
    >
      <Timer aria-hidden="true" className="size-4" />
      {formatCountdown(left)}
    </p>
  )
}
