import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'

// Icons
import { History } from 'lucide-react'

// Components
import { SectionMenuLayout } from './section-menu-layout'

// Types
import type { ReactNode } from 'react'
import type { SectionMenuGroup } from '../types/section-menu.types'

const groups: SectionMenuGroup[] = [
  { key: 'server', label: 'Servidor', items: [{ key: 'overview', label: 'Visão geral' }] },
]

const labels = {
  navigation: 'Menu',
  search: 'Buscar no menu',
  clear: 'Limpar busca',
  empty: 'Nada com esse nome.',
  select: 'Ir para',
}

function renderLayout(trailAction?: ReactNode) {
  render(
    <SectionMenuLayout
      groups={groups}
      activeKey="overview"
      onSelect={() => undefined}
      labels={labels}
      trailAction={trailAction}
    >
      <p>Conteúdo</p>
    </SectionMenuLayout>,
  )
  // A trilha é o `<p>` "Servidor / Visão geral"; o título do grupo no menu também é `<p>`.
  return screen.getByText(
    (_, element) => element?.tagName === 'P' && element.textContent === 'Servidor / Visão geral',
  )
}

describe('SectionMenuLayout e a linha da trilha', () => {
  it('com a ação, a trilha fica na linha da altura dela, à vista também no celular', () => {
    const row = renderLayout(<button type="button">24 h</button>)?.parentElement

    expect(row?.className).toContain('min-h-9')
    expect(row?.className).toContain('flex')
    expect(row?.className).not.toContain('hidden')
  })

  it('com `null`, a linha guarda a altura da ação só na área de trabalho', () => {
    const row = renderLayout(null)?.parentElement

    expect(row?.className).toContain('min-h-9')
    expect(row?.className.split(' ')).toEqual(expect.arrayContaining(['hidden', 'lg:flex']))
    expect(screen.queryByRole('button', { name: '24 h' })).toBeNull()
  })

  it('sem a prop, a trilha fica sozinha, sem altura reservada', () => {
    const trail = renderLayout()

    expect(trail?.parentElement?.className).not.toContain('min-h-9')
  })
})

describe('SectionMenuLayout e a ação do fim do menu', () => {
  function renderWithAction(onClick = vi.fn()) {
    render(
      <SectionMenuLayout
        groups={groups}
        activeKey="overview"
        onSelect={() => undefined}
        labels={labels}
        menuAction={{
          groupLabel: 'Registro',
          label: 'Ver registro',
          icon: History,
          opensDialog: true,
          onClick,
        }}
      >
        <p>Conteúdo</p>
      </SectionMenuLayout>,
    )
    return onClick
  }

  it('na área de trabalho, o item fica no menu, e a trilha fica sozinha', () => {
    renderWithAction()

    const nav = screen.getByRole('navigation')
    expect(within(nav).getByText('Registro')).toBeTruthy()
    expect(
      within(nav).getByRole('button', { name: 'Ver registro' }).getAttribute('aria-haspopup'),
    ).toBe('dialog')

    const trail = screen.getByText(
      (_, element) => element?.tagName === 'P' && element.textContent === 'Servidor / Visão geral',
    )
    expect(trail.parentElement?.className).not.toContain('min-h-9')
  })

  it('no celular, o botão só com o ícone fica na linha do seletor', () => {
    const onClick = renderWithAction()

    const select = screen.getByRole('combobox', { name: 'Ir para' })
    const row = select.parentElement
    const button = within(row as HTMLElement).getByRole('button', { name: 'Ver registro' })

    expect(row?.className.split(' ')).toEqual(expect.arrayContaining(['flex', 'lg:hidden']))
    expect(button.textContent).toBe('')
    expect(button.getAttribute('title')).toBe('Ver registro')
    expect(button.getAttribute('aria-haspopup')).toBe('dialog')

    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('sem a ação, nem o grupo nem o botão do celular aparecem', () => {
    renderLayout()

    expect(screen.queryByText('Registro')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Ver registro' })).toBeNull()
  })

  it('com o nome acessível, os dois botões o levam, e o texto à vista continua o rótulo', () => {
    render(
      <SectionMenuLayout
        groups={groups}
        activeKey="overview"
        onSelect={() => undefined}
        labels={labels}
        menuAction={{
          groupLabel: 'Registro',
          label: 'Ver registro',
          accessibleLabel: 'Ver registro desta unidade',
          icon: History,
          onClick: vi.fn(),
        }}
      >
        <p>Conteúdo</p>
      </SectionMenuLayout>,
    )

    const buttons = screen.getAllByRole('button', { name: 'Ver registro desta unidade' })
    expect(buttons).toHaveLength(2)
    expect(within(screen.getByRole('navigation')).getByText('Ver registro')).toBeTruthy()
  })
})
