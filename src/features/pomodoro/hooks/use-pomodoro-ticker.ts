// React
import { useEffect, useRef } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Toast
import { toast } from 'sonner'

// Hooks
import { usePomodoro, usePomodoroKey } from './use-pomodoro'

// Lib
import { completePomodoro } from '../lib/pomodoro.lib'
import { readPomodoroState, writePomodoroState } from '../lib/pomodoro.store'
import { playPomodoroChime, showPomodoroNotification } from '../lib/pomodoro-alerts'

/** De quanto em quanto tempo o relógio confere o fim da etapa. */
const TICK_MS = 1000

/**
 * O único relógio que conclui a etapa (ADR 0003, decisão 3), montado uma vez
 * pelo botão flutuante. No fim de uma etapa, toca o bipe, mostra o aviso na
 * tela e a notificação do navegador (regras do Pomodoro, §3.3).
 *
 * A primeira conferência, logo ao montar, é silenciosa: a etapa que terminou
 * com o app fechado aparece concluída, sem som (§3.3).
 */
export function usePomodoroTicker(): void {
  const key = usePomodoroKey()
  const { state } = usePomodoro()
  const { t } = useTranslation('pomodoro')
  const isFirstCheck = useRef(true)

  useEffect(() => {
    const check = () => {
      // Relê o armazenamento: outra aba pode ter concluído a etapa antes.
      const { state: next, completed } = completePomodoro(readPomodoroState(key), Date.now())
      const silent = isFirstCheck.current
      isFirstCheck.current = false
      if (!completed) return

      writePomodoroState(key, next)
      if (silent) return

      const title = t(`finished.${completed}`)
      const body = t(`finished.next.${next.phase}`)
      if (next.settings.sound) playPomodoroChime()
      showPomodoroNotification(title, body)
      toast.info(title, { description: body })
    }

    check()
    if (state.status !== 'running') return
    const id = window.setInterval(check, TICK_MS)
    return () => window.clearInterval(id)
  }, [key, state.status, state.endsAt, t])
}
