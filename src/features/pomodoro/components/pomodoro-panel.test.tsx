import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { PomodoroPanel } from './pomodoro-panel'
import { pomodoroStorageKey, readPomodoroState, resetPomodoroStore } from '../lib/pomodoro.store'

vi.mock('#/app/providers/auth-provider', () => ({
  useAuth: () => ({ user: { id: 'aluno-1' } }),
}))

const KEY = pomodoroStorageKey('aluno-1')

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

afterEach(() => {
  window.localStorage.clear()
  resetPomodoroStore()
})

describe('PomodoroPanel', () => {
  it('começa no foco de 25 minutos e inicia e pausa (regras do Pomodoro, §3.2)', () => {
    render(<PomodoroPanel />)

    expect(screen.getByText('25:00')).toBeTruthy()
    expect(screen.getByText('Foco 1 de 4')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    expect(readPomodoroState(KEY).status).toBe('running')

    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeTruthy()
  })

  it('pula para a pausa curta e troca de etapa pelas abas', () => {
    render(<PomodoroPanel />)

    fireEvent.click(screen.getByRole('button', { name: 'Pular para a próxima etapa' }))
    expect(screen.getByRole('button', { name: 'Pausa curta' }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(screen.getByText('05:00')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Pausa longa' }))
    expect(screen.getByText('15:00')).toBeTruthy()
  })

  it('ajusta o tempo de foco, preso nos limites (§3.4)', () => {
    render(<PomodoroPanel />)

    fireEvent.click(screen.getByRole('button', { name: 'Ajustar tempos' }))
    const focus = screen.getByLabelText('Foco (min)')
    fireEvent.change(focus, { target: { value: '120' } })
    fireEvent.blur(focus)
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }))

    expect(screen.getByText('90:00')).toBeTruthy()
  })
})
