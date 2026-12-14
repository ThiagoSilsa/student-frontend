import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Home } from 'lucide-react'

import { RenderSidebarItems } from './sidebar-menu-itens'
import { SidebarMenu, SidebarProvider, TooltipProvider } from '#/shared/components'

import type { SidebarItem } from '../types/sidebar.type'

// A sidebar consulta o breakpoint no mount; o jsdom não traz matchMedia.
beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
})

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
  useRouterState: () => ({ location: { pathname: '/home' } }),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

function Badge() {
  return (
    <span data-slot="sidebar-badge" className="ml-auto">
      7
    </span>
  )
}

function renderItems(items: SidebarItem[]) {
  return render(
    <TooltipProvider>
      <SidebarProvider>
        <SidebarMenu>
          <RenderSidebarItems items={items} open setOpen={vi.fn()} />
        </SidebarMenu>
      </SidebarProvider>
    </TooltipProvider>,
  )
}

describe('RenderSidebarItems', () => {
  const notebooks: SidebarItem = {
    label: 'sidebar.items.notebooks',
    icon: Home,
    path: '/notebooks',
    badge: Badge,
  }

  // O botão perde o `data-slot` para o TooltipTrigger (`asChild`), mas mantém o
  // `data-sidebar` — é por ele que os testes o encontram.
  it('renderiza o badge do item dentro do próprio botão, depois do rótulo', () => {
    renderItems([notebooks])

    const badge = screen.getByText('7')
    const label = screen.getByText('sidebar.items.notebooks')

    expect(badge.closest('[data-sidebar="menu-button"]')).not.toBeNull()
    expect(badge.closest('[data-sidebar="menu-button"]')).toBe(
      label.closest('[data-sidebar="menu-button"]'),
    )
    expect(label.compareDocumentPosition(badge)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('o badge é o último filho do botão, encostado na direita', () => {
    renderItems([notebooks])

    const button = screen.getByText('7').closest('[data-sidebar="menu-button"]')

    expect(button?.lastElementChild?.textContent).toBe('7')
  })

  it('item expansível ignora o badge: a borda direita é do chevron', () => {
    renderItems([
      {
        label: 'sidebar.items.settings',
        icon: Home,
        badge: Badge,
        children: [{ label: 'sidebar.items.home', icon: Home, path: '/home' }],
      },
    ])

    /*
      Renderizar o badge aqui exigiria decidir a margem do chevron por ele ter
      ou não renderizado algo — e o de não lidas some no zero, que é o estado
      mais comum. A versão que dividia o espaço deixava o chevron colado no
      rótulo enquanto não houvesse mensagem.
    */
    expect(screen.queryByText('7')).toBeNull()

    const chevron = document.querySelector('[data-slot="sidebar-chevron"]')
    expect(chevron?.getAttribute('class')).toContain('ml-auto')
  })

  it('item sem badge não ganha nada além do ícone e do rótulo', () => {
    renderItems([{ label: 'sidebar.items.home', icon: Home, path: '/home' }])

    expect(screen.queryByText('7')).toBeNull()
    expect(document.querySelector('[data-slot="sidebar-badge"]')).toBeNull()
  })
})
