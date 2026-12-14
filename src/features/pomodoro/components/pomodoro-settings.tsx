// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Label } from '#/shared/components/ui/label'
import { ToggleSwitch } from '#/shared/components/toggle-switch'

// Lib
import {
  DEFAULT_POMODORO_SETTINGS,
  POMODORO_SETTING_LIMITS,
  clampSetting,
} from '../lib/pomodoro.lib'

// Types
import type { PomodoroSettings } from '../types/pomodoro.types'

type NumericSetting = keyof typeof POMODORO_SETTING_LIMITS

const FIELDS: NumericSetting[] = [
  'focusMinutes',
  'shortBreakMinutes',
  'longBreakMinutes',
  'focusesBeforeLongBreak',
]

interface PomodoroSettingsFormProps {
  settings: PomodoroSettings
  onChange: (patch: Partial<PomodoroSettings>) => void
  onDone: () => void
}

/**
 * O ajuste dos tempos e do som (regras do Pomodoro, §3.4). O número vale ao
 * sair do campo ou no Enter, preso nos limites: no meio da digitação o campo
 * pode ficar vazio sem virar o mínimo.
 */
export function PomodoroSettingsForm({ settings, onChange, onDone }: PomodoroSettingsFormProps) {
  const { t } = useTranslation('pomodoro')
  const [drafts, setDrafts] = useState<Partial<Record<NumericSetting, string>>>({})

  const commit = (field: NumericSetting) => {
    const draft = drafts[field]
    if (draft === undefined) return
    const value = clampSetting(Number(draft), POMODORO_SETTING_LIMITS[field])
    onChange({ [field]: value })
    setDrafts((current) => ({ ...current, [field]: undefined }))
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => {
          const limits = POMODORO_SETTING_LIMITS[field]
          const id = `pomodoro-${field}`
          return (
            <div key={field} className="flex flex-col gap-1.5">
              <Label htmlFor={id} className="text-xs">
                {t(`settings.${field}`)}
              </Label>
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={limits.min}
                max={limits.max}
                value={drafts[field] ?? String(settings[field])}
                onChange={(event) =>
                  setDrafts((current) => ({ ...current, [field]: event.target.value }))
                }
                onBlur={() => commit(field)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') commit(field)
                }}
              />
              <span className="text-muted-foreground text-[11px]">
                {t('settings.range', { min: limits.min, max: limits.max })}
              </span>
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="pomodoro-sound" className="text-sm">
          {t('settings.sound')}
        </Label>
        <ToggleSwitch
          id="pomodoro-sound"
          checked={settings.sound}
          onCheckedChange={() => onChange({ sound: !settings.sound })}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDrafts({})
            onChange(DEFAULT_POMODORO_SETTINGS)
          }}
        >
          {t('settings.restore')}
        </Button>
        <Button size="sm" onClick={onDone}>
          {t('settings.done')}
        </Button>
      </div>
    </div>
  )
}
