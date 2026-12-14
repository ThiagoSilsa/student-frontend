// Schemas
import { POMODORO_STATE_VERSION } from '../schemas/pomodoro.schema'

// Types
import type {
  PomodoroPhase,
  PomodoroSettings,
  PomodoroState,
  SettingLimits,
} from '../types/pomodoro.types'

/*
  As transições do Pomodoro (regras do Pomodoro, §3), como funções puras: o
  estado entra, o estado novo sai. O instante vem de fora, e o tempo que falta
  é sempre `endsAt - agora` enquanto conta (ADR 0003, decisão 2).
*/

/** Os tempos padrão (§3.1). */
export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  focusesBeforeLongBreak: 4,
  sound: true,
}

/** Os limites de cada ajuste (§3.4). */
export const POMODORO_SETTING_LIMITS: Record<
  Exclude<keyof PomodoroSettings, 'sound'>,
  SettingLimits
> = {
  focusMinutes: { min: 1, max: 90 },
  shortBreakMinutes: { min: 1, max: 30 },
  longBreakMinutes: { min: 1, max: 60 },
  focusesBeforeLongBreak: { min: 2, max: 8 },
}

const MINUTE_MS = 60_000

/**
 * A duração cheia de uma etapa.
 *
 * @param phase - A etapa.
 * @param settings - Os tempos.
 * @returns A duração, em ms.
 */
export function phaseDurationMs(phase: PomodoroPhase, settings: PomodoroSettings): number {
  const minutes =
    phase === 'focus'
      ? settings.focusMinutes
      : phase === 'short-break'
        ? settings.shortBreakMinutes
        : settings.longBreakMinutes
  return minutes * MINUTE_MS
}

/**
 * Uma etapa parada no tempo cheio.
 *
 * @param state - O estado atual.
 * @param phase - A etapa.
 * @param completedFocuses - Os focos concluídos no ciclo.
 * @returns O estado parado.
 */
function idleAt(state: PomodoroState, phase: PomodoroPhase, completedFocuses: number) {
  const durationMs = phaseDurationMs(phase, state.settings)
  return {
    ...state,
    phase,
    status: 'idle' as const,
    endsAt: null,
    remainingMs: durationMs,
    durationMs,
    completedFocuses,
  }
}

/**
 * O Pomodoro novo: foco, parado, no tempo cheio.
 *
 * @param settings - Os tempos; sem eles, os padrão.
 * @returns O estado inicial.
 */
export function initialPomodoroState(
  settings: PomodoroSettings = DEFAULT_POMODORO_SETTINGS,
): PomodoroState {
  const durationMs = phaseDurationMs('focus', settings)
  return {
    version: POMODORO_STATE_VERSION,
    phase: 'focus',
    status: 'idle',
    endsAt: null,
    remainingMs: durationMs,
    durationMs,
    completedFocuses: 0,
    settings,
    notificationAsked: false,
  }
}

/**
 * O tempo que falta da etapa.
 *
 * @param state - O estado.
 * @param now - O instante, em ms.
 * @returns O que falta, em ms, nunca negativo.
 */
export function remainingMs(state: PomodoroState, now: number): number {
  if (state.status === 'running' && state.endsAt !== null) return Math.max(0, state.endsAt - now)
  return state.remainingMs
}

/**
 * Iniciar ou continuar (§3.2).
 *
 * @param state - O estado.
 * @param now - O instante, em ms.
 * @returns O estado contando.
 */
export function startPomodoro(state: PomodoroState, now: number): PomodoroState {
  if (state.status === 'running') return state
  return { ...state, status: 'running', endsAt: now + state.remainingMs }
}

/**
 * Pausar: congela o que falta (§3.2).
 *
 * @param state - O estado.
 * @param now - O instante, em ms.
 * @returns O estado pausado.
 */
export function pausePomodoro(state: PomodoroState, now: number): PomodoroState {
  if (state.status !== 'running') return state
  return { ...state, status: 'paused', endsAt: null, remainingMs: remainingMs(state, now) }
}

/**
 * Reiniciar: a etapa volta ao tempo cheio, parada (§3.2).
 *
 * @param state - O estado.
 * @returns O estado parado.
 */
export function resetPomodoro(state: PomodoroState): PomodoroState {
  return idleAt(state, state.phase, state.completedFocuses)
}

/**
 * Escolher a etapa pelas abas: para o tempo e mostra a etapa no tempo
 * cheio; a contagem de focos não muda (§3.2).
 *
 * @param state - O estado.
 * @param phase - A etapa escolhida.
 * @returns O estado parado na etapa.
 */
export function selectPomodoroPhase(state: PomodoroState, phase: PomodoroPhase): PomodoroState {
  return idleAt(state, phase, state.completedFocuses)
}

/**
 * A etapa que vem depois da atual (§3.1): depois de um foco concluído, a
 * pausa longa a cada N focos e a curta nos outros; depois de uma pausa, um
 * foco. Um foco pulado não conta (§3.2).
 *
 * @param state - O estado.
 * @param focusCompleted - Se o foco foi concluído, e não pulado.
 * @returns A etapa seguinte e os focos concluídos no ciclo.
 */
export function nextPomodoroPhase(
  state: PomodoroState,
  focusCompleted: boolean,
): { phase: PomodoroPhase; completedFocuses: number } {
  if (state.phase === 'focus') {
    const completedFocuses = state.completedFocuses + (focusCompleted ? 1 : 0)
    const phase =
      completedFocuses >= state.settings.focusesBeforeLongBreak ? 'long-break' : 'short-break'
    return { phase, completedFocuses }
  }
  if (state.phase === 'long-break') return { phase: 'focus', completedFocuses: 0 }
  return { phase: 'focus', completedFocuses: state.completedFocuses }
}

/**
 * Pular: encerra a etapa sem concluí-la e passa para a seguinte, parada (§3.2).
 *
 * @param state - O estado.
 * @returns O estado na etapa seguinte.
 */
export function skipPomodoro(state: PomodoroState): PomodoroState {
  const next = nextPomodoroPhase(state, false)
  return idleAt(state, next.phase, next.completedFocuses)
}

/**
 * Conclui a etapa que chegou a zero e passa para a seguinte, parada (§3.3).
 * Idempotente: fora do tempo, devolve o mesmo estado.
 *
 * @param state - O estado.
 * @param now - O instante, em ms.
 * @returns O estado novo e a etapa concluída, ou `null` quando nada terminou.
 */
export function completePomodoro(
  state: PomodoroState,
  now: number,
): { state: PomodoroState; completed: PomodoroPhase | null } {
  if (state.status !== 'running' || state.endsAt === null || state.endsAt > now) {
    return { state, completed: null }
  }
  const next = nextPomodoroPhase(state, true)
  return { state: idleAt(state, next.phase, next.completedFocuses), completed: state.phase }
}

/**
 * Prende um ajuste nos limites (§3.4).
 *
 * @param value - O valor digitado.
 * @param limits - Os limites.
 * @returns O valor inteiro dentro dos limites.
 */
export function clampSetting(value: number, limits: SettingLimits): number {
  if (!Number.isFinite(value)) return limits.min
  return Math.min(limits.max, Math.max(limits.min, Math.round(value)))
}

/**
 * Ajusta os tempos (§3.4): a etapa parada no tempo cheio passa a ter o tempo
 * novo; a em andamento ou pausada termina com o tempo com que começou.
 *
 * @param state - O estado.
 * @param patch - Os ajustes.
 * @returns O estado com os ajustes.
 */
export function updatePomodoroSettings(
  state: PomodoroState,
  patch: Partial<PomodoroSettings>,
): PomodoroState {
  const merged = { ...state.settings, ...patch }
  const settings: PomodoroSettings = {
    focusMinutes: clampSetting(merged.focusMinutes, POMODORO_SETTING_LIMITS.focusMinutes),
    shortBreakMinutes: clampSetting(
      merged.shortBreakMinutes,
      POMODORO_SETTING_LIMITS.shortBreakMinutes,
    ),
    longBreakMinutes: clampSetting(
      merged.longBreakMinutes,
      POMODORO_SETTING_LIMITS.longBreakMinutes,
    ),
    focusesBeforeLongBreak: clampSetting(
      merged.focusesBeforeLongBreak,
      POMODORO_SETTING_LIMITS.focusesBeforeLongBreak,
    ),
    sound: merged.sound,
  }
  const next = { ...state, settings }
  return state.status === 'idle' ? idleAt(next, state.phase, state.completedFocuses) : next
}

/**
 * Formata o que falta como `mm:ss`, arredondando o segundo para cima: o
 * relógio só mostra `00:00` quando acabou.
 *
 * @param ms - O que falta, em ms.
 * @returns O relógio.
 */
export function formatPomodoroClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/**
 * Em que foco do ciclo o aluno está, para "Foco 2 de 4" (§3.1).
 *
 * @param state - O estado.
 * @returns O foco atual (ou o último concluído, numa pausa) e o total.
 */
export function pomodoroCyclePosition(state: PomodoroState): { current: number; total: number } {
  const total = state.settings.focusesBeforeLongBreak
  const current = state.phase === 'focus' ? state.completedFocuses + 1 : state.completedFocuses
  return { current: Math.min(Math.max(current, 1), total), total }
}

/**
 * O Pomodoro está em uso: contando ou pausado (regras, §2.3).
 *
 * @param state - O estado.
 * @returns `true` fora do tempo cheio parado.
 */
export function isPomodoroActive(state: PomodoroState): boolean {
  return state.status !== 'idle'
}
