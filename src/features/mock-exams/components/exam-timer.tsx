// React
import { useEffect, useRef } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Timer } from 'lucide-react'

// Hooks
import { useCountdown } from '../hooks/use-countdown'

// Lib
import { cn } from '#/shared/lib/utils'
import { formatCountdown, isRunningOut } from '../lib/mock-exam-session.lib'

// Types
import type { ExamTimerProps } from '../types/mock-exams-components.types'

/**
 * O cronômetro (regras de Simulados, §4.5): o tempo que falta, em destaque nos
 * últimos 10 minutos. Ao zerar, avisa uma vez: o servidor entrega a prova.
 */
export function ExamTimer({ expiresAt, onTimeUp }: ExamTimerProps) {
  const { t } = useTranslation('mockExams')
  const left = useCountdown(expiresAt)
  const warned = useRef(false)
  const timeUp = useRef(onTimeUp)
  useEffect(() => {
    timeUp.current = onTimeUp
  })

  useEffect(() => {
    if (left > 0 || warned.current) return
    warned.current = true
    timeUp.current()
  }, [left])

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
