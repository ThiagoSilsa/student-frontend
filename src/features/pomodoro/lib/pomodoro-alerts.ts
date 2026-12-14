/*
  Os avisos do fim de uma etapa (regras do Pomodoro, §3.3 e §3.6): o bipe
  sintetizado pelo Web Audio, sem arquivo (ADR 0003, decisão 4), e a
  notificação do navegador, quando o aluno permitiu.
*/

/** As duas notas do bipe, em Hz, e quando cada uma começa, em segundos. */
const CHIME_NOTES = [
  { frequency: 784, at: 0 },
  { frequency: 1046.5, at: 0.22 },
] as const

const NOTE_SECONDS = 0.4

/**
 * Toca o bipe de fim de etapa. Sem Web Audio, ou com o som bloqueado pelo
 * navegador, não toca nada.
 */
export function playPomodoroChime(): void {
  if (typeof window === 'undefined' || typeof window.AudioContext !== 'function') return
  try {
    const context = new window.AudioContext()
    void context.resume()
    for (const note of CHIME_NOTES) {
      const start = context.currentTime + note.at
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = note.frequency
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + NOTE_SECONDS)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + NOTE_SECONDS + 0.05)
    }
    window.setTimeout(() => void context.close(), 1000)
  } catch {
    // Som bloqueado: o aviso na tela basta (§3.6).
  }
}

/** Se o navegador notifica e o que o aluno respondeu. */
export type NotificationSupport = NotificationPermission | 'unsupported'

/**
 * O estado da notificação neste navegador.
 *
 * @returns A permissão, ou `unsupported`.
 */
export function notificationSupport(): NotificationSupport {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  return window.Notification.permission
}

/**
 * Pede a permissão de notificar, só quando o aluno ainda não respondeu (§3.6).
 * Precisa vir de um clique do aluno.
 */
export async function requestNotificationPermission(): Promise<void> {
  if (notificationSupport() !== 'default') return
  try {
    await window.Notification.requestPermission()
  } catch {
    // Navegador que recusa o pedido: fica só o som e o aviso na tela.
  }
}

/**
 * Mostra a notificação do sistema, se o aluno permitiu (§3.3).
 *
 * @param title - O título.
 * @param body - O texto.
 * @returns `true` quando a notificação saiu.
 */
export function showPomodoroNotification(title: string, body: string): boolean {
  if (notificationSupport() !== 'granted') return false
  try {
    new window.Notification(title, { body, icon: '/logo.png', tag: 'pomodoro' })
    return true
  } catch {
    return false
  }
}
