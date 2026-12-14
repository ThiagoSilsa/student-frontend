import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

// Icons
import { History } from 'lucide-react'

// Components
import { SectionMenu } from './section-menu'

// Types
import type { SectionMenuGroup } from '../types/section-menu.types'

const groups: SectionMenuGroup[] = [
  {
    key: 'import',
    label: 'Importar',
    items: [
      { key: 'leads', label: 'Leads' },
      { key: 'units', label: 'Unidades' },
    ],
  },
  { key: 'history', label: 'Histórico', items: [{ key: 'audit', label: 'Auditoria' }] },
]

const labels = {
  navigation: 'Menu',
  search: 'Buscar no menu',
  clear: 'Limpar busca',
  empty: 'Nada com esse nome.',
  select: 'Ir para',
}

/** Os itens à vista no menu, sem o botão que apaga a busca. */
const visibleItems = () =>
  screen
    .queryAllByRole('button')
    .filter((button) => button.getAttribute('aria-label') !== labels.clear)
    .map((button) => button.textContent)

describe('SectionMenu', () => {
  it('mostra os grupos com o nome que a tela deu ao menu', () => {
    render(<SectionMenu groups={groups} activeKey="leads" onSelect={vi.fn()} labels={labels} />)

    expect(screen.getByRole('navigation', { name: 'Menu' })).toBeTruthy()
    expect(screen.getByText('Importar')).toBeTruthy()
    expect(screen.getByText('Histórico')).toBeTruthy()
  })

  it('marca o item ativo como a página atual', () => {
    render(<SectionMenu groups={groups} activeKey="units" onSelect={vi.fn()} labels={labels} />)

    expect(screen.getByRole('button', { current: 'page' }).textContent).toBe('Unidades')
  })

  it('escolher um item avisa com o item inteiro', () => {
    const onSelect = vi.fn()
    render(<SectionMenu groups={groups} activeKey="leads" onSelect={onSelect} labels={labels} />)

    fireEvent.click(screen.getByRole('button', { name: 'Auditoria' }))

    expect(onSelect).toHaveBeenCalledWith({ key: 'audit', label: 'Auditoria' })
  })

  it('o item que já está aberto não avisa de novo', () => {
    const onSelect = vi.fn()
    render(<SectionMenu groups={groups} activeKey="leads" onSelect={onSelect} labels={labels} />)

    fireEvent.click(screen.getByRole('button', { name: 'Leads' }))

    expect(onSelect).not.toHaveBeenCalled()
  })

  it('a busca recorta o menu e avisa quando nada bate', () => {
    render(<SectionMenu groups={groups} activeKey="leads" onSelect={vi.fn()} labels={labels} />)
    const search = screen.getByRole('searchbox', { name: 'Buscar no menu' })

    fireEvent.change(search, { target: { value: 'unidade' } })
    expect(visibleItems()).toEqual(['Unidades'])

    fireEvent.change(search, { target: { value: 'nada disso' } })
    expect(visibleItems()).toHaveLength(0)
    expect(screen.getByText('Nada com esse nome.')).toBeTruthy()
  })

  it('sem busca, mostra só os grupos e pede só os textos do menu', () => {
    render(
      <SectionMenu
        groups={groups}
        activeKey="leads"
        onSelect={vi.fn()}
        searchable={false}
        labels={{ navigation: 'Menu', select: 'Ir para' }}
      />,
    )

    expect(screen.queryByRole('searchbox')).toBeNull()
    expect(visibleItems()).toEqual(['Leads', 'Unidades', 'Auditoria'])
  })

  it('o X apaga a busca de uma vez e devolve o foco ao campo', () => {
    render(<SectionMenu groups={groups} activeKey="leads" onSelect={vi.fn()} labels={labels} />)
    const search = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Buscar no menu' })

    expect(screen.queryByRole('button', { name: 'Limpar busca' })).toBeNull()

    fireEvent.change(search, { target: { value: 'auditoria' } })
    fireEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))

    expect(search.value).toBe('')
    expect(document.activeElement).toBe(search)
    expect(screen.getByRole('button', { name: 'Leads' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Limpar busca' })).toBeNull()
  })

  it('mostra a contagem do item ao lado do rótulo, e o rótulo inteiro no title', () => {
    render(
      <SectionMenu
        groups={[
          {
            key: 'team',
            label: 'Equipe',
            items: [{ key: 'invitations', label: 'Convites pendentes', count: 3 }],
          },
        ]}
        activeKey="users"
        onSelect={vi.fn()}
        searchable={false}
        labels={{ navigation: 'Menu', select: 'Ir para' }}
      />,
    )

    const item = screen.getByRole('button', { name: 'Convites pendentes (3)' })
    expect(item.querySelector('[title="Convites pendentes"]')).toBeTruthy()
  })

  it('pinta de âmbar a contagem de itens que precisam de atenção', () => {
    render(
      <SectionMenu
        groups={[
          {
            key: 'operation',
            label: 'Operação',
            items: [
              { key: 'users', label: 'Usuários', count: 4 },
              { key: 'integrations', label: 'Integrações', count: 2, countTone: 'warning' },
            ],
          },
        ]}
        activeKey="users"
        onSelect={vi.fn()}
        searchable={false}
        labels={{ navigation: 'Menu', select: 'Ir para' }}
      />,
    )

    const badgeOf = (name: string) =>
      screen.getByRole('button', { name }).querySelector('span:last-child')?.className ?? ''

    expect(badgeOf('Integrações (2)')).toContain('bg-amber-100')
    expect(badgeOf('Usuários (4)')).toContain('bg-accent')
  })

  it('mostra o ponto de aviso do item e diz o aviso ao leitor de tela', () => {
    render(
      <SectionMenu
        groups={[
          {
            key: 'server',
            label: 'Servidor',
            items: [
              { key: 'overview', label: 'Visão geral' },
              { key: 'queues', label: 'Filas', status: { tone: 'critical', label: 'crítico' } },
              { key: 'disk', label: 'Disco', status: { tone: 'warning', label: 'atenção' } },
            ],
          },
        ]}
        activeKey="overview"
        onSelect={vi.fn()}
        searchable={false}
        labels={{ navigation: 'Menu', select: 'Ir para' }}
      />,
    )

    const dotOf = (name: string) =>
      screen.getByRole('button', { name }).querySelector('[data-tone]')?.className ?? ''

    expect(dotOf('Filas (crítico)')).toContain('bg-destructive')
    expect(dotOf('Disco (atenção)')).toContain('bg-warning')
    expect(
      screen.getByRole('button', { name: 'Visão geral' }).querySelector('[data-tone]'),
    ).toBeNull()
  })

  describe('a ação no fim do menu', () => {
    const action = {
      groupLabel: 'Registro',
      label: 'Ver registro',
      icon: History,
      onClick: vi.fn(),
    }

    it('entra como o último grupo da lista, e rola com ela', () => {
      render(
        <SectionMenu
          groups={groups}
          activeKey="leads"
          onSelect={vi.fn()}
          labels={labels}
          action={action}
        />,
      )

      const group = screen.getByText('Registro').parentElement
      const list = screen.getByText('Importar').parentElement?.parentElement

      expect(list?.className).toContain('overflow-y-auto')
      expect(list?.lastElementChild).toBe(group)
    })

    it('chama a ação, e não o onSelect, e não ganha o destaque de item ativo', () => {
      const onSelect = vi.fn()
      const onClick = vi.fn()
      render(
        <SectionMenu
          groups={groups}
          activeKey="leads"
          onSelect={onSelect}
          labels={labels}
          action={{ ...action, onClick }}
        />,
      )

      const item = screen.getByRole('button', { name: 'Ver registro' })
      fireEvent.click(item)

      expect(onClick).toHaveBeenCalledOnce()
      expect(onSelect).not.toHaveBeenCalled()
      expect(item.getAttribute('aria-current')).toBeNull()
      expect(item.getAttribute('aria-haspopup')).toBeNull()
    })

    it('continua à vista quando a busca não acha nenhuma seção', () => {
      render(
        <SectionMenu
          groups={groups}
          activeKey="leads"
          onSelect={vi.fn()}
          labels={labels}
          action={action}
        />,
      )

      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } })

      expect(screen.getByText(labels.empty)).toBeTruthy()
      expect(screen.getByRole('button', { name: 'Ver registro' })).toBeTruthy()
    })

    it('sem a ação, o grupo não existe', () => {
      render(<SectionMenu groups={groups} activeKey="leads" onSelect={vi.fn()} labels={labels} />)

      expect(screen.queryByText('Registro')).toBeNull()
    })
  })
})
