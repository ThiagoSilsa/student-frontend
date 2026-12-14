import { z } from 'zod'

/*
  O Pomodoro guardado no navegador (ADR 0003, decisão 2; regras do Pomodoro).
  A versão descarta o que uma versão antiga do formato gravou.
*/

/** A versão do formato guardado. */
export const POMODORO_STATE_VERSION = 1

/** As etapas (§3.1). */
export const pomodoroPhaseSchema = z.enum(['focus', 'short-break', 'long-break'])

/** Parado (no tempo cheio), contando ou pausado (§3.2). */
export const pomodoroStatusSchema = z.enum(['idle', 'running', 'paused'])

/** Os tempos e o som (§3.4). */
export const pomodoroSettingsSchema = z.object({
  focusMinutes: z.int().min(1).max(90),
  shortBreakMinutes: z.int().min(1).max(30),
  longBreakMinutes: z.int().min(1).max(60),
  focusesBeforeLongBreak: z.int().min(2).max(8),
  sound: z.boolean(),
})

export const pomodoroStateSchema = z.object({
  version: z.literal(POMODORO_STATE_VERSION),
  phase: pomodoroPhaseSchema,
  status: pomodoroStatusSchema,
  /** O instante em que a etapa termina, em ms desde a época; só contando. */
  endsAt: z.number().nullable(),
  /** O que falta, em ms, parado ou pausado. Contando, vale `endsAt - agora`. */
  remainingMs: z.number().nonnegative(),
  /** A duração da etapa ao começar, para a barra de progresso. */
  durationMs: z.number().positive(),
  /** Focos concluídos no ciclo em andamento (§3.1). */
  completedFocuses: z.int().nonnegative(),
  settings: pomodoroSettingsSchema,
  /** Se o app já pediu a permissão de notificar (§3.6). */
  notificationAsked: z.boolean(),
})
