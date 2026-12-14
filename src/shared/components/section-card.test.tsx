import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Tag } from 'lucide-react'

import { SectionCard } from './section-card'

import type { SectionCardProps } from './section-card'

/**
 * Desenha o card com uma ação marcada e devolve a caixa que a envolve.
 *
 * As classes de quebra de linha ficam no cabeçalho e na caixa da ação, e não
 * na ação em si: é por elas que o teste confere o comportamento.
 */
function renderAction(props: Partial<SectionCardProps> = {}) {
  render(
    <SectionCard title="Desempenho por atendente" action={<button>Exportar</button>} {...props}>
      <p>conteúdo</p>
    </SectionCard>,
  )

  const actionBox = screen.getByRole('button', { name: 'Exportar' }).parentElement
  const header = actionBox?.parentElement

  return { actionBox, header }
}

describe('SectionCard', () => {
  it('mantém a ação ao lado do título, sem encolher, por padrão', () => {
    const { actionBox, header } = renderAction()

    expect(actionBox?.className).toContain('shrink-0')
    expect(header?.className).not.toContain('flex-wrap')
  })

  it('com wrapAction, deixa a ação descer para baixo do título e encolher', () => {
    const { actionBox, header } = renderAction({ wrapAction: true })

    expect(header?.className).toContain('flex-wrap')
    expect(actionBox?.className).toContain('min-w-0')
    expect(actionBox?.className).not.toContain('shrink-0')
  })

  it('por padrão, desenha o título pequeno de sempre, com o ícone de 16 px', () => {
    render(
      <SectionCard icon={Tag} title="Ofertas" description="Até 20 ofertas">
        <p>conteúdo</p>
      </SectionCard>,
    )

    const title = screen.getByText('Ofertas')
    expect(title.className).toContain('text-sm')
    expect(title.querySelector('svg')?.getAttribute('class')).toContain('h-4 w-4')
    expect(screen.getByText('Até 20 ofertas').className).toContain('text-xs')
  })

  it('com headerVariant="group", usa o cabeçalho do SettingsGroup dentro do card', () => {
    const onReset = vi.fn()
    render(
      <SectionCard
        icon={Tag}
        title="Ofertas"
        description="Até 20 ofertas"
        action={<button>Exportar</button>}
        onReset={onReset}
        headerVariant="group"
      >
        <p>conteúdo</p>
      </SectionCard>,
    )

    const title = screen.getByText('Ofertas')
    expect(title).toBe(screen.getByRole('heading', { level: 3, name: 'Ofertas' }))
    expect(title.className).toContain('text-base')
    expect(title.className).toContain('font-semibold')
    expect(title.querySelector('svg')).toBeNull()
    expect(screen.getByText('Até 20 ofertas').className).toContain('text-sm')

    const header = title.closest('[data-slot="card-header"]')
    expect(header?.closest('[data-slot="card"]')).toBeTruthy()
    const iconBox = header?.querySelector('span')
    expect(iconBox?.className).toContain('bg-primary/10')
    expect(iconBox?.className).toContain('h-9 w-9')

    const actionBox = screen.getByRole('button', { name: 'Exportar' }).parentElement
    expect(actionBox?.className).toContain('ml-auto')
    expect(header?.className).toContain('flex-wrap')
    fireEvent.click(screen.getByRole('button', { name: 'Padrão' }))
    expect(onReset).toHaveBeenCalled()
    expect(screen.getByText('conteúdo')).toBeTruthy()
  })

  it('com headerVariant="group" e sem título, omite o cabeçalho', () => {
    const { container } = render(
      <SectionCard headerVariant="group">
        <p>conteúdo</p>
      </SectionCard>,
    )

    expect(container.querySelector('[data-slot="card-header"]')).toBeNull()
    expect(screen.getByText('conteúdo')).toBeTruthy()
  })
})
