import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { SidebarProvider } from '#/shared/components'

import SidebarSearch from './sidebar-search'

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

describe('SidebarSearch', () => {
  it('não toma o foco quando a página carrega com a sidebar aberta', () => {
    render(<SidebarSearch items={[]} open setOpen={vi.fn()} />)
    expect(document.activeElement).not.toBe(screen.getByRole('textbox'))
  })

  it('foca o campo quando a sidebar recolhida é aberta', () => {
    const { rerender } = render(
      <SidebarProvider>
        <SidebarSearch items={[]} open={false} setOpen={vi.fn()} />
      </SidebarProvider>,
    )
    rerender(
      <SidebarProvider>
        <SidebarSearch items={[]} open setOpen={vi.fn()} />
      </SidebarProvider>,
    )
    expect(document.activeElement).toBe(screen.getByRole('textbox'))
  })
})
