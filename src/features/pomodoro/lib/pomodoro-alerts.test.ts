import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  notificationSupport,
  playPomodoroChime,
  requestNotificationPermission,
  showPomodoroNotification,
} from './pomodoro-alerts'

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Um `Notification` falso, com a permissão dada. */
function stubNotification(permission: NotificationPermission) {
  const created: { title: string; options?: NotificationOptions }[] = []
  const requestPermission = vi.fn(() => Promise.resolve('granted' as NotificationPermission))
  class FakeNotification {
    static permission = permission
    static requestPermission = requestPermission
    constructor(title: string, options?: NotificationOptions) {
      created.push({ title, options })
    }
  }
  vi.stubGlobal('Notification', FakeNotification)
  return { created, requestPermission }
}

describe('notificação (regras do Pomodoro, §3.6)', () => {
  it('pede a permissão só quando o aluno ainda não respondeu', async () => {
    const asked = stubNotification('default')
    await requestNotificationPermission()
    expect(asked.requestPermission).toHaveBeenCalledOnce()

    const denied = stubNotification('denied')
    await requestNotificationPermission()
    expect(denied.requestPermission).not.toHaveBeenCalled()
  })

  it('notifica só com a permissão dada', () => {
    const granted = stubNotification('granted')
    expect(showPomodoroNotification('Foco concluído', 'Hora da pausa')).toBe(true)
    expect(granted.created).toEqual([
      { title: 'Foco concluído', options: expect.objectContaining({ body: 'Hora da pausa' }) },
    ])

    stubNotification('denied')
    expect(showPomodoroNotification('Foco concluído', 'Hora da pausa')).toBe(false)
  })

  it('diz quando o navegador não tem notificação', () => {
    vi.stubGlobal('Notification', undefined)
    Reflect.deleteProperty(window, 'Notification')
    expect(notificationSupport()).toBe('unsupported')
  })
})

describe('playPomodoroChime', () => {
  it('toca duas notas pelo Web Audio', () => {
    const oscillators: { start: ReturnType<typeof vi.fn> }[] = []
    const param = () => ({
      value: 0,
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    })
    class FakeAudioContext {
      currentTime = 0
      destination = {}
      resume = vi.fn(() => Promise.resolve())
      close = vi.fn(() => Promise.resolve())
      createOscillator() {
        const oscillator = {
          type: '',
          frequency: param(),
          connect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
        }
        oscillators.push(oscillator)
        return oscillator
      }
      createGain() {
        return { gain: param(), connect: vi.fn() }
      }
    }
    vi.stubGlobal('AudioContext', FakeAudioContext)

    playPomodoroChime()

    expect(oscillators).toHaveLength(2)
    expect(oscillators.every((oscillator) => oscillator.start.mock.calls.length === 1)).toBe(true)
  })

  it('não quebra sem Web Audio', () => {
    vi.stubGlobal('AudioContext', undefined)
    expect(() => playPomodoroChime()).not.toThrow()
  })
})
