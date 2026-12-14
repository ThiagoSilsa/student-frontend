import type { z } from 'zod'

import type {
  pomodoroPhaseSchema,
  pomodoroSettingsSchema,
  pomodoroStateSchema,
  pomodoroStatusSchema,
} from '../schemas/pomodoro.schema'

/* Tipos do Pomodoro, derivados dos schemas. */

export type PomodoroPhase = z.infer<typeof pomodoroPhaseSchema>
export type PomodoroStatus = z.infer<typeof pomodoroStatusSchema>
export type PomodoroSettings = z.infer<typeof pomodoroSettingsSchema>
export type PomodoroState = z.infer<typeof pomodoroStateSchema>

/** Os limites de um ajuste (§3.4). */
export interface SettingLimits {
  min: number
  max: number
}
