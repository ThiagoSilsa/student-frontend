import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useLoginHandlers } from './use-login-handlers'
import { LOGIN_EXIT_MS } from '../constants/login-transition.constants'
import type { ReactNode } from 'react'
import { DEMO_PASSWORD } from '#/shared/mocks'

// Mocks
const mockNavigate = vi.fn()
const mockInvalidateQueries = vi.fn()
const mockAuthLogin = vi.fn()
const mockToastError = vi.fn()
const mockTc = vi.fn((key: string) => key)

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('@tanstack/react-query', async () => {
  const actual = await vi.importActual('@tanstack/react-query')
  return {
    ...actual,
    useQueryClient: () => ({ invalidateQueries: mockInvalidateQueries }),
  }
})

vi.mock('#/app/providers/auth-provider', () => ({
  useAuth: () => ({ login: mockAuthLogin }),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => mockTc(key) }),
}))

vi.mock('sonner', () => ({
  toast: { error: (...args: unknown[]) => mockToastError(...args) },
}))

// Mock dos services
const mockLogin = vi.fn()

vi.mock('../services/auth.service', () => ({
  default: { login: (...args: unknown[]) => mockLogin(...args) },
}))

const mockPrefersReducedMotion = vi.fn(() => true)
const mockMarkLoginArrival = vi.fn()

// Sem movimento, a saída não espera: os testes não dependem do relógio.
vi.mock('#/shared/utils/prefers-reduced-motion', () => ({
  prefersReducedMotion: () => mockPrefersReducedMotion(),
}))

vi.mock('#/shared/lib/login-arrival.lib', () => ({
  markLoginArrival: () => mockMarkLoginArrival(),
}))

function createQueryWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return React.createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

function renderLogin() {
  return renderHook(() => useLoginHandlers(), { wrapper: createQueryWrapper() })
}

const studentUser = {
  id: 'u1',
  email: 'pessoa@exemplo.com',
  name: 'Pessoa',
  role: 'STUDENT' as const,
  permissionCodes: [],
}

describe('useLoginHandlers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPrefersReducedMotion.mockReturnValue(true)
    mockNavigate.mockResolvedValue(undefined)
  })

  describe('conta demo', () => {
    it('abre a sessão do aluno sem rede e leva ao Início', async () => {
      const { result } = renderLogin()

      await act(() =>
        result.current.handleSubmit({
          email: 'aluno@demo.techlithy.com',
          password: DEMO_PASSWORD,
        }),
      )

      expect(mockLogin).not.toHaveBeenCalled()
      expect(mockAuthLogin).toHaveBeenCalledWith(
        expect.objectContaining({ user: expect.objectContaining({ role: 'STUDENT' }) }),
      )
      expect(mockMarkLoginArrival).toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith({ to: '/home' })
      expect(result.current.isLeaving).toBe(true)
    })

    it('leva a equipe ao backoffice', async () => {
      const { result } = renderLogin()

      await act(() =>
        result.current.handleSubmit({
          email: 'equipe@demo.techlithy.com',
          password: DEMO_PASSWORD,
        }),
      )

      expect(mockNavigate).toHaveBeenCalledWith({ to: '/backoffice' })
    })

    it('recusa a senha errada sem ir à rede, com o erro de credenciais', async () => {
      const { result } = renderLogin()

      await act(() =>
        result.current.handleSubmit({ email: 'aluno@demo.techlithy.com', password: 'errada' }),
      )

      expect(mockLogin).not.toHaveBeenCalled()
      expect(mockAuthLogin).not.toHaveBeenCalled()
      expect(result.current.authError).toBe('errors.invalidCredentials')
    })

    it('limpa o erro local', async () => {
      const { result } = renderLogin()

      await act(() =>
        result.current.handleSubmit({ email: 'aluno@demo.techlithy.com', password: 'errada' }),
      )
      act(() => result.current.clearAuthError())

      expect(result.current.authError).toBeNull()
    })
  })

  describe('conta que não é demo', () => {
    it('entra pela API e leva à área do papel', async () => {
      mockLogin.mockResolvedValue({ accessToken: 'token', user: studentUser })
      const { result } = renderLogin()

      await act(() =>
        result.current.handleSubmit({ email: 'pessoa@exemplo.com', password: 'segredo' }),
      )

      expect(mockLogin).toHaveBeenCalledWith({ email: 'pessoa@exemplo.com', password: 'segredo' })
      expect(mockAuthLogin).toHaveBeenCalledWith({ accessToken: 'token', user: studentUser })
      expect(mockNavigate).toHaveBeenCalledWith({ to: '/home' })
    })

    it('avisa a recusa da API e não abre sessão', async () => {
      mockLogin.mockRejectedValue(new Error('falhou'))
      const { result } = renderLogin()

      await act(() =>
        result.current.handleSubmit({ email: 'pessoa@exemplo.com', password: 'segredo' }),
      )

      expect(mockAuthLogin).not.toHaveBeenCalled()
      expect(mockToastError).toHaveBeenCalled()
      expect(result.current.authError).not.toBeNull()
    })
  })

  describe('saída', () => {
    it('espera a tela se dissolver quando há movimento', async () => {
      vi.useFakeTimers()
      try {
        mockPrefersReducedMotion.mockReturnValue(false)
        const { result } = renderLogin()

        let done = false
        act(() => {
          void result.current
            .handleSubmit({ email: 'aluno@demo.techlithy.com', password: DEMO_PASSWORD })
            .then(() => {
              done = true
            })
        })
        await act(async () => {
          await vi.advanceTimersByTimeAsync(LOGIN_EXIT_MS - 1)
        })
        expect(mockNavigate).not.toHaveBeenCalled()

        await act(async () => {
          await vi.advanceTimersByTimeAsync(1)
        })
        expect(mockNavigate).toHaveBeenCalledWith({ to: '/home' })
        expect(done).toBe(true)
      } finally {
        vi.useRealTimers()
      }
    })

    it('mostra a tela de novo se a navegação falhar', async () => {
      mockNavigate.mockRejectedValue(new Error('rota'))
      vi.spyOn(console, 'error').mockImplementation(() => undefined)
      const { result } = renderLogin()

      await act(() =>
        result.current.handleSubmit({
          email: 'aluno@demo.techlithy.com',
          password: DEMO_PASSWORD,
        }),
      )

      expect(result.current.isLeaving).toBe(false)
    })
  })
})
