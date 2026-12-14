import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { clearAuthSession, setAuthSession } from '#/shared/lib/auth-storage'
import { demoUserFromAccount, findDemoAccountByEmail } from '#/shared/mocks'
import { DemoSessionBanner } from './demo-session-banner'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

function startDemoSession(): void {
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo não encontrada')
  setAuthSession({ accessToken: 'demo-token', user: demoUserFromAccount(account) })
}

describe('DemoSessionBanner', () => {
  afterEach(() => {
    clearAuthSession()
  })

  it('não renderiza nada fora da sessão demo', () => {
    render(<DemoSessionBanner />)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('renderiza a faixa global durante a sessão demo', () => {
    startDemoSession()

    render(<DemoSessionBanner />)

    const banner = screen.getByRole('status')
    expect(banner).toBeDefined()
    // Com useTranslation mockado (t devolve a chave), o texto vem de `title`.
    expect(screen.getByText('title')).toBeDefined()
  })

  it('some quando a sessão deixa de ser demo', () => {
    startDemoSession()

    const { unmount } = render(<DemoSessionBanner />)
    expect(screen.queryByRole('status')).not.toBeNull()

    clearAuthSession()
    unmount()
    render(<DemoSessionBanner />)

    expect(screen.queryByRole('status')).toBeNull()
  })

  it('ocupa o lugar dela no fluxo no mobile e só gruda no topo no desktop', () => {
    startDemoSession()

    render(<DemoSessionBanner />)

    const classes = screen.getByRole('status').className.split(/\s+/)

    // No mobile a faixa é estática: o conteúdo começa abaixo dela e ela sobe
    // junto com a página. Grudada no topo, ela cobriria o que rolasse por
    // baixo; quem mantém esse comportamento é só o desktop.
    expect(classes).not.toContain('sticky')
    expect(classes).not.toContain('top-14')
    expect(classes).toContain('md:sticky')
    expect(classes).toContain('md:top-0')
  })

  it('não oferece botão de fechar', () => {
    startDemoSession()

    render(<DemoSessionBanner />)

    expect(screen.queryByRole('button')).toBeNull()
  })
})
