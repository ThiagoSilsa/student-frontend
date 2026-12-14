import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'

import { CascadeAccordionSection } from './components/cascade-accordion-section'
import { CascadeAccordionProgress } from './components/cascade-accordion-progress'
import { useCascadeAccordion } from './hook/use-cascade-accordion'
import { sectionStatus } from './lib/section-status'

function renderSection(overrides: Partial<Parameters<typeof CascadeAccordionSection>[0]> = {}) {
  const onToggle = vi.fn()
  const props = {
    index: 2,
    title: 'Permissões',
    description: 'Selecione o que este cargo pode fazer',
    status: 'current' as const,
    isOpen: false,
    onToggle,
    children: <p>conteúdo da etapa</p>,
    ...overrides,
  }
  const { container } = render(<CascadeAccordionSection {...props} />)
  return { onToggle, container }
}

describe('CascadeAccordionSection', () => {
  it('mostra o selo ao lado do título quando há um', () => {
    renderSection({ titleBadge: <span>2 avisos</span> })

    const title = screen.getByText('Permissões')
    expect(title.textContent).toContain('2 avisos')
  })

  it('mostra o número enquanto a etapa não foi concluída', () => {
    renderSection({ status: 'current' })

    expect(screen.queryByText('2')).not.toBeNull()
  })

  it('troca o número por um check quando concluída', () => {
    renderSection({ status: 'done' })

    expect(screen.queryByText('2')).toBeNull()
  })

  it('mantém a descrição visível recolhida e aberta', () => {
    const { container } = renderSection({ isOpen: false })
    expect(screen.queryByText('Selecione o que este cargo pode fazer')).not.toBeNull()
    container.remove()

    renderSection({ isOpen: true })
    expect(screen.queryByText('Selecione o que este cargo pode fazer')).not.toBeNull()
  })

  it('revela o conteúdo quando aberta e o mantém fora do DOM quando recolhida', () => {
    const { container } = renderSection({ isOpen: true })
    expect(screen.queryByText('conteúdo da etapa')).not.toBeNull()
    container.remove()

    renderSection({ isOpen: false })
    expect(screen.queryByText('conteúdo da etapa')).toBeNull()
  })

  it('avisa ao clicar no cabeçalho, inclusive em etapa concluída', () => {
    const { onToggle } = renderSection({ status: 'done', isOpen: false })

    fireEvent.click(screen.getByRole('button', { name: /permissões/i }))

    expect(onToggle).toHaveBeenCalled()
  })

  it('marca o título como obrigatório quando required', () => {
    const { container } = renderSection({ required: true })

    expect(container.textContent).toContain('*')
  })

  it('mostra o resumo só quando recolhida, no lugar da descrição', () => {
    // Recolhida com resumo → resumo no lugar do hint fixo.
    const { container } = renderSection({ isOpen: false, collapsedSummary: 'Fechou negócio' })
    expect(screen.queryByText('Fechou negócio')).not.toBeNull()
    expect(screen.queryByText('Selecione o que este cargo pode fazer')).toBeNull()
    container.remove()

    // Aberta → volta a exibir o hint fixo, sem o resumo.
    renderSection({ isOpen: true, collapsedSummary: 'Fechou negócio' })
    expect(screen.queryByText('Fechou negócio')).toBeNull()
    expect(screen.queryByText('Selecione o que este cargo pode fazer')).not.toBeNull()
  })

  it('envolve a etapa numa borda na variante card (padrão), sem borda na plain', () => {
    const { container: card } = renderSection({ variant: 'card' })
    expect(card.querySelector('[data-slot="collapsible"]')?.className).toContain('border')
    card.remove()

    const { container: plain } = renderSection({ variant: 'plain' })
    expect(plain.querySelector('[data-slot="collapsible"]')?.className ?? '').not.toContain(
      'border',
    )
  })
})

describe('CascadeAccordionProgress', () => {
  it('exibe o contador e o rótulo', () => {
    render(<CascadeAccordionProgress done={2} total={3} label="2 de 3 concluídas" />)

    expect(screen.queryByText('2 de 3 concluídas')).not.toBeNull()
    expect(screen.queryByText('2/3')).not.toBeNull()
  })

  it('não quebra com total zero (evita divisão por zero)', () => {
    render(<CascadeAccordionProgress done={0} total={0} label="nada a fazer" />)

    expect(screen.queryByText('0/0')).not.toBeNull()
  })
})

describe('sectionStatus', () => {
  it('retorna done quando concluída, independente do que está aberto', () => {
    expect(sectionStatus('a', 'b', true)).toBe('done')
  })

  it('retorna current quando é a etapa aberta e não está concluída', () => {
    expect(sectionStatus('a', 'a', false)).toBe('current')
  })

  it('retorna pending quando não está aberta nem concluída', () => {
    expect(sectionStatus('a', 'b', false)).toBe('pending')
  })
})

describe('useCascadeAccordion', () => {
  it('abre a etapa inicial e alterna: abre, fecha e troca', () => {
    const { result } = renderHook(() => useCascadeAccordion<'a' | 'b'>('a'))

    expect(result.current.openSection).toBe('a')

    // Clicar na etapa aberta fecha
    act(() => result.current.toggle('a'))
    expect(result.current.openSection).toBeNull()

    // Abrir outra
    act(() => result.current.toggle('b'))
    expect(result.current.openSection).toBe('b')

    // Trocar diretamente para outra (uma aberta por vez)
    act(() => result.current.toggle('a'))
    expect(result.current.openSection).toBe('a')
  })
})
