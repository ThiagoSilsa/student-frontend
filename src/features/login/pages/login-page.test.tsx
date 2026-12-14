import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoginPage } from './login-page'

// Mocks
vi.mock('../components/login-card', () => ({
  LoginCard: () => <div data-testid="login-card">LoginCard</div>,
}))

const mockIsLeaving = vi.fn(() => false)
type AuthState = { isReady: boolean; isAuthenticated: boolean; user: { role: string } | null }
const mockAuth = vi.fn((): AuthState => ({ isReady: true, isAuthenticated: false, user: null }))
const navigateTo = vi.fn()

vi.mock('#/app/providers/auth-provider', () => ({
  useAuth: () => mockAuth(),
}))

vi.mock('@tanstack/react-router', () => ({
  Navigate: ({ to }: { to: string }) => {
    navigateTo(to)
    return null
  },
}))

vi.mock('../hooks/use-login-handlers', () => ({
  useLoginHandlers: () => ({ isLeaving: mockIsLeaving() }),
}))

/*
  A moldura — marca, idioma e tema — saiu daqui para `PublicPageShell`, que tem
  o próprio teste. O que resta desta página é o que ela enquadra.
*/
vi.mock('#/shared/components/public-page-shell', () => ({
  PublicPageShell: ({
    children,
    isLeaving,
  }: {
    children: React.ReactNode
    isLeaving?: boolean
  }) => (
    <div data-testid="public-page-shell" data-leaving={String(isLeaving)}>
      {children}
    </div>
  ),
}))

// ---------------------------------------------------------------------------
// LoginPage
// ---------------------------------------------------------------------------
describe('LoginPage', () => {
  beforeEach(() => {
    mockIsLeaving.mockReturnValue(false)
    mockAuth.mockReturnValue({ isReady: true, isAuthenticated: false, user: null })
    navigateTo.mockClear()
  })

  it('should render login card', () => {
    render(<LoginPage />)

    expect(screen.getByTestId('login-card')).toBeDefined()
  })

  it('should render the card inside the public shell', () => {
    render(<LoginPage />)

    const shell = screen.getByTestId('public-page-shell')

    expect(shell.contains(screen.getByTestId('login-card'))).toBe(true)
  })

  // A saída dissolve a moldura inteira, e não só o cartão.
  it('should hand the leaving state to the shell', () => {
    mockIsLeaving.mockReturnValue(true)

    render(<LoginPage />)

    expect(screen.getByTestId('public-page-shell').dataset.leaving).toBe('true')
  })

  it('leva quem já tem sessão para a área do papel', () => {
    mockAuth.mockReturnValue({ isReady: true, isAuthenticated: true, user: { role: 'STAFF' } })

    render(<LoginPage />)

    expect(navigateTo).toHaveBeenCalledWith('/backoffice')
    expect(screen.queryByTestId('login-card')).toBeNull()
  })

  it('não redireciona durante a saída animada do próprio login', () => {
    mockIsLeaving.mockReturnValue(true)
    mockAuth.mockReturnValue({ isReady: true, isAuthenticated: true, user: { role: 'STUDENT' } })

    render(<LoginPage />)

    expect(navigateTo).not.toHaveBeenCalled()
    expect(screen.getByTestId('login-card')).toBeDefined()
  })
})
