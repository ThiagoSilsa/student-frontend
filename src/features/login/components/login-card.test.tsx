import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { LoginCard } from './login-card'

// Types
import type { UseLoginHandlersReturn } from '../types/login.types'

// Mocks
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

function makeLogin(overrides: Partial<UseLoginHandlersReturn> = {}): UseLoginHandlersReturn {
  return {
    handleSubmit: vi.fn(async () => undefined),
    isSubmitting: false,
    isLeaving: false,
    authError: null,
    clearAuthError: vi.fn(),
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// LoginCard
// ---------------------------------------------------------------------------
describe('LoginCard', () => {
  it('envia e-mail e senha válidos', async () => {
    const login = makeLogin()
    render(<LoginCard login={login} />)

    fireEvent.change(screen.getByLabelText('form.emailLabel'), {
      target: { value: 'aluno@exemplo.com' },
    })
    fireEvent.change(screen.getByLabelText('form.passwordLabel'), {
      target: { value: 'segredo' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'form.submit' }))

    await waitFor(() =>
      expect(login.handleSubmit).toHaveBeenCalledWith(
        { email: 'aluno@exemplo.com', password: 'segredo' },
        expect.anything(),
      ),
    )
  })

  it('mostra a recusa das credenciais', () => {
    render(<LoginCard login={makeLogin({ authError: 'Credenciais inválidas' })} />)

    expect(screen.getByText('Credenciais inválidas')).toBeDefined()
  })

  it('mostra o aviso de rodapé fora do cartão', () => {
    render(<LoginCard login={makeLogin()} />)

    const form = screen.getByText('form.title').closest('div.p-6') as HTMLElement
    expect(form.contains(screen.getByText('form.footer'))).toBe(false)
  })
})
