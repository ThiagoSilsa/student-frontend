import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { SidebarHeaderComponent } from './sidebar-header'

const navigate = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigate,
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('#/shared/components', () => ({
  Logo: () => <span>logo</span>,
  SidebarHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

describe('SidebarHeaderComponent', () => {
  beforeEach(() => {
    navigate.mockClear()
  })

  it('mostra o rótulo do produto quando não recebe outro', () => {
    render(<SidebarHeaderComponent state="expanded" />)
    expect(screen.getByText('app.product')).toBeTruthy()
  })

  it('mostra o rótulo recebido, como o do backoffice', () => {
    render(<SidebarHeaderComponent state="expanded" product="BACKOFFICE" />)
    expect(screen.getByText('BACKOFFICE')).toBeTruthy()
  })

  it('leva ao Início do aluno no clique da marca', () => {
    render(<SidebarHeaderComponent state="expanded" />)
    fireEvent.click(screen.getByRole('button'))
    expect(navigate).toHaveBeenCalledWith({ to: '/home' })
  })

  it('leva ao destino recebido no clique da marca', () => {
    render(<SidebarHeaderComponent state="expanded" homePath="/backoffice" />)
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' })
    expect(navigate).toHaveBeenCalledWith({ to: '/backoffice' })
  })
})
