import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { StudyToolsFloating } from './study-tools-floating'
import { resetPomodoroStore } from '#/features/pomodoro/lib/pomodoro.store'
import { FLOATING_BUTTON_SPACE_VAR } from '../hooks/use-floating-button-space'

vi.mock('#/app/providers/auth-provider', () => ({
  useAuth: () => ({ user: { id: 'aluno-1' } }),
}))

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

afterEach(() => {
  window.localStorage.clear()
  resetPomodoroStore()
})

describe('StudyToolsFloating', () => {
  it('abre o menu de ferramentas e o Pomodoro (regras do Pomodoro, §2.2)', () => {
    render(<StudyToolsFloating />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir as ferramentas de estudo' }))
    expect(screen.getByRole('dialog', { name: 'Ferramentas de estudo' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Pomodoro/ }))
    expect(screen.getByRole('dialog', { name: 'Pomodoro' })).toBeTruthy()
    expect(screen.getByText('25:00')).toBeTruthy()
  })

  it('fecha com Esc e reabre na última ferramenta', () => {
    render(<StudyToolsFloating />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir as ferramentas de estudo' }))
    fireEvent.click(screen.getByRole('button', { name: /Pomodoro/ }))

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Abrir as ferramentas de estudo' }))
    expect(screen.getByRole('dialog', { name: 'Pomodoro' })).toBeTruthy()
  })

  it('mostra o tempo do Pomodoro no botão quando em uso (§2.3)', () => {
    render(<StudyToolsFloating />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir as ferramentas de estudo' }))
    fireEvent.click(screen.getByRole('button', { name: /Pomodoro/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(
      screen.getByRole('button', { name: /Pomodoro: faltam 25:00|Pomodoro: faltam 24:5/ }),
    ).toBeTruthy()
  })

  it('reserva o canto da tela enquanto está montado', () => {
    const { unmount } = render(<StudyToolsFloating />)
    expect(document.documentElement.style.getPropertyValue(FLOATING_BUTTON_SPACE_VAR)).not.toBe('')

    unmount()
    expect(document.documentElement.style.getPropertyValue(FLOATING_BUTTON_SPACE_VAR)).toBe('')
  })
})
