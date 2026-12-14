// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Pause, Play, RotateCcw, Settings2, SkipForward } from 'lucide-react'

// Hooks
import { useNow } from '../hooks/use-now'
import { usePomodoro } from '../hooks/use-pomodoro'

// Lib
import { formatPomodoroClock, pomodoroCyclePosition, remainingMs } from '../lib/pomodoro.lib'
import { notificationSupport } from '../lib/pomodoro-alerts'
import { cn } from '#/shared/lib/utils'

// Components
import { PomodoroSettingsForm } from './pomodoro-settings'
import { Button } from '#/shared/components/ui/button'
import { Progress } from '#/shared/components/ui/progress'

// Types
import type { PomodoroPhase } from '../types/pomodoro.types'

const PHASES: PomodoroPhase[] = ['focus', 'short-break', 'long-break']

/**
 * O Pomodoro no painel do botão flutuante (regras do Pomodoro, §3): as abas
 * das etapas, o relógio, os controles e o ajuste dos tempos.
 */
export function PomodoroPanel() {
  const { t } = useTranslation('pomodoro')
  const { state, actions } = usePomodoro()
  const [isEditing, setIsEditing] = useState(false)
  const now = useNow(state.status === 'running')

  if (isEditing) {
    return (
      <PomodoroSettingsForm
        settings={state.settings}
        onChange={actions.updateSettings}
        onDone={() => setIsEditing(false)}
      />
    )
  }

  const left = remainingMs(state, now)
  const elapsed = Math.round(((state.durationMs - left) / state.durationMs) * 100)
  const cycle = pomodoroCyclePosition(state)
  const isBreak = state.phase !== 'focus'
  const support = notificationSupport()
  const notificationsOff =
    state.notificationAsked && (support === 'denied' || support === 'unsupported')

  return (
    <div className="flex flex-col gap-4 p-4">
      <div
        role="group"
        aria-label={t('phases-label')}
        className="bg-muted grid grid-cols-3 gap-1 rounded-lg p-1"
      >
        {PHASES.map((phase) => (
          <button
            key={phase}
            type="button"
            aria-pressed={state.phase === phase}
            onClick={() => actions.selectPhase(phase)}
            className={cn(
              'text-muted-foreground cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
              'hover:text-foreground focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
              state.phase === phase && 'bg-background text-foreground shadow-xs',
            )}
          >
            {t(`phase.${phase}`)}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-1 py-1">
        <span
          className={cn(
            'text-5xl font-semibold tracking-tight tabular-nums',
            isBreak && 'text-emerald-600 dark:text-emerald-400',
          )}
        >
          {formatPomodoroClock(left)}
        </span>
        <span className="text-muted-foreground text-sm">
          {state.phase === 'focus'
            ? t('cycle', { current: cycle.current, total: cycle.total })
            : t(`phase.${state.phase}`)}
        </span>
      </div>

      <Progress
        value={elapsed}
        aria-label={t('progress')}
        className={cn(
          isBreak && 'bg-emerald-500/20 [&>[data-slot=progress-indicator]]:bg-emerald-500',
        )}
      />

      <div className="flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={actions.reset}
          aria-label={t('controls.reset')}
          title={t('controls.reset')}
        >
          <RotateCcw aria-hidden="true" />
        </Button>
        {state.status === 'running' ? (
          <Button className="min-w-32" onClick={actions.pause}>
            <Pause aria-hidden="true" />
            {t('controls.pause')}
          </Button>
        ) : (
          <Button className="min-w-32" onClick={actions.start}>
            <Play aria-hidden="true" />
            {t(state.status === 'paused' ? 'controls.resume' : 'controls.start')}
          </Button>
        )}
        <Button
          variant="outline"
          size="icon"
          onClick={actions.skip}
          aria-label={t('controls.skip')}
          title={t('controls.skip')}
        >
          <SkipForward aria-hidden="true" />
        </Button>
      </div>

      {notificationsOff ? (
        <p className="text-muted-foreground text-center text-xs">{t('notifications-off')}</p>
      ) : null}

      <Button variant="ghost" size="sm" className="self-center" onClick={() => setIsEditing(true)}>
        <Settings2 aria-hidden="true" />
        {t('settings.open')}
      </Button>
    </div>
  )
}
