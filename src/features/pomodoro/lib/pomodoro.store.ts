// Schemas
import { pomodoroStateSchema } from '../schemas/pomodoro.schema'

// Lib
import { initialPomodoroState } from './pomodoro.lib'

// Types
import type { PomodoroState } from '../types/pomodoro.types'

/*
  O Pomodoro guardado no navegador, fora da árvore React (ADR 0003, decisão
  2). Os componentes leem com `useSyncExternalStore`; cada conta tem a própria
  chave (regras do Pomodoro, §3.7), e duas abas veem o mesmo Pomodoro pelo
  evento `storage` (§3.5).
*/

const KEY_PREFIX = 'student.pomodoro.'

/** O que foi gravado onde o `localStorage` recusou (aba privada, cota cheia). */
const memory = new Map<string, string>()

/** O último estado lido de cada chave, para devolver a mesma referência sem mudança. */
const snapshots = new Map<string, { raw: string | null; state: PomodoroState }>()

const listeners = new Set<() => void>()

/**
 * A chave do Pomodoro de uma conta.
 *
 * @param userId - O id do usuário.
 * @returns A chave no `localStorage`.
 */
export function pomodoroStorageKey(userId: string): string {
  return `${KEY_PREFIX}${userId}`
}

function readRaw(key: string): string | null {
  if (memory.has(key)) return memory.get(key) ?? null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeRaw(key: string, raw: string): void {
  try {
    window.localStorage.setItem(key, raw)
    memory.delete(key)
  } catch {
    memory.set(key, raw)
  }
}

function parse(raw: string | null): PomodoroState | null {
  if (raw === null) return null
  try {
    const result = pomodoroStateSchema.safeParse(JSON.parse(raw))
    return result.success ? result.data : null
  } catch {
    return null
  }
}

/**
 * O Pomodoro de uma chave. Lê o armazenamento a cada chamada, para ver o que
 * outra aba gravou, e devolve a mesma referência enquanto nada mudou. Um
 * formato antigo ou quebrado dá o Pomodoro inicial.
 *
 * @param key - A chave da conta.
 * @returns O estado.
 */
export function readPomodoroState(key: string): PomodoroState {
  const raw = readRaw(key)
  const cached = snapshots.get(key)
  if (cached && cached.raw === raw) return cached.state
  const state = parse(raw) ?? initialPomodoroState()
  snapshots.set(key, { raw, state })
  return state
}

function notify(): void {
  for (const listener of listeners) listener()
}

/**
 * Grava o Pomodoro de uma chave e avisa quem lê.
 *
 * @param key - A chave da conta.
 * @param state - O estado novo.
 */
export function writePomodoroState(key: string, state: PomodoroState): void {
  writeRaw(key, JSON.stringify(state))
  notify()
}

/**
 * Aplica uma transição ao Pomodoro de uma chave.
 *
 * @param key - A chave da conta.
 * @param update - A transição.
 * @returns O estado depois dela.
 */
export function updatePomodoroState(
  key: string,
  update: (state: PomodoroState) => PomodoroState,
): PomodoroState {
  const current = readPomodoroState(key)
  const next = update(current)
  if (next !== current) writePomodoroState(key, next)
  return next
}

function handleStorage(event: StorageEvent): void {
  if (event.key === null || event.key.startsWith(KEY_PREFIX)) notify()
}

/**
 * Assina as mudanças do Pomodoro, desta aba e das outras.
 *
 * @param listener - Quem é avisado.
 * @returns O cancelamento da assinatura.
 */
export function subscribePomodoro(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', handleStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', handleStorage)
  }
}

/** Esquece o que ficou em memória. Só para testes. */
export function resetPomodoroStore(): void {
  memory.clear()
  snapshots.clear()
}
