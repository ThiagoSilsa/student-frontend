import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { CollapsibleSection } from './components/collapsible-section'

import type { CollapsibleSectionProps } from './types/collapsible-section.types'

function renderSection(overrides: Partial<CollapsibleSectionProps> = {}) {
  return render(
    <CollapsibleSection title="Funil" summary="Gargalo em Agendamento em 2 unidades" {...overrides}>
      <p>tabela do funil</p>
    </CollapsibleSection>,
  )
}

const trigger = () => screen.getByRole('button', { name: /funil/i })

describe('CollapsibleSection', () => {
  afterEach(() => {
    window.localStorage.clear()
  })

  it('começa fechada, com título e resumo à vista e o corpo fora do DOM', () => {
    renderSection()

    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByText('Gargalo em Agendamento em 2 unidades')).not.toBeNull()
    expect(screen.queryByText('tabela do funil')).toBeNull()
  })

  it('o botão se chama pelo título e é descrito pelo resumo, inteiro no title', () => {
    renderSection()

    expect(screen.getByRole('button', { name: 'Funil' })).toBe(trigger())
    const summary = screen.getByText('Gargalo em Agendamento em 2 unidades')
    expect(trigger().getAttribute('aria-describedby')).toBe(summary.id)
    expect(summary.getAttribute('title')).toBe('Gargalo em Agendamento em 2 unidades')
  })

  it('fechada, o botão não aponta para um corpo que não existe', () => {
    renderSection()

    expect(trigger().hasAttribute('aria-controls')).toBe(false)
  })

  it('sem chave, a escolha não vai para o navegador', () => {
    renderSection()
    fireEvent.click(trigger())

    expect(window.localStorage.length).toBe(0)
  })

  it('abre e fecha pelo cabeçalho, ligando o botão ao corpo', () => {
    renderSection()

    fireEvent.click(trigger())
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    const body = screen.getByText('tabela do funil').parentElement
    expect(trigger().getAttribute('aria-controls')).toBe(body?.id)

    fireEvent.click(trigger())
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByText('tabela do funil')).toBeNull()
  })

  it('o título nomeia a seção e o botão fica dentro do título', () => {
    renderSection({ headingLevel: 2 })

    expect(screen.getByRole('region', { name: 'Funil' })).not.toBeNull()
    expect(screen.getByRole('heading', { level: 2 }).contains(trigger())).toBe(true)
  })

  it('abre de início com defaultOpen', () => {
    renderSection({ defaultOpen: true })

    expect(screen.queryByText('tabela do funil')).not.toBeNull()
  })

  it('lembra a escolha da pessoa na chave dada', () => {
    const { unmount } = renderSection({ storageKey: 'secao:u1:funil' })
    fireEvent.click(trigger())
    expect(window.localStorage.getItem('secao:u1:funil')).toBe('true')
    unmount()

    renderSection({ storageKey: 'secao:u1:funil' })
    expect(screen.queryByText('tabela do funil')).not.toBeNull()
  })

  it('a escolha guardada vale mais que o padrão', () => {
    window.localStorage.setItem('secao:u1:fila', 'false')

    renderSection({ storageKey: 'secao:u1:fila', defaultOpen: true })

    expect(screen.queryByText('tabela do funil')).toBeNull()
  })

  it('segue o padrão quando ele muda e a pessoa ainda não escolheu', () => {
    const { rerender } = renderSection({ storageKey: 'secao:u1:fila', defaultOpen: false })
    expect(screen.queryByText('tabela do funil')).toBeNull()

    rerender(
      <CollapsibleSection title="Funil" storageKey="secao:u1:fila" defaultOpen>
        <p>tabela do funil</p>
      </CollapsibleSection>,
    )
    expect(screen.queryByText('tabela do funil')).not.toBeNull()
  })

  it('sem resumo, mostra só o título', () => {
    renderSection({ summary: undefined })

    expect(trigger().textContent).toBe('Funil')
  })

  describe('reveal', () => {
    it('abre e rola até a seção, sem gravar a escolha', () => {
      const scrollIntoView = vi.fn()
      Element.prototype.scrollIntoView = scrollIntoView

      renderSection({ storageKey: 'secao-revelada', reveal: true })

      expect(trigger().getAttribute('aria-expanded')).toBe('true')
      expect(scrollIntoView).toHaveBeenCalledTimes(1)
      expect(window.localStorage.getItem('secao-revelada')).toBeNull()
    })

    it('espera virar verdadeiro e só revela uma vez', () => {
      const scrollIntoView = vi.fn()
      Element.prototype.scrollIntoView = scrollIntoView

      const view = renderSection({ reveal: false })
      expect(trigger().getAttribute('aria-expanded')).toBe('false')

      const rerender = (reveal: boolean) =>
        view.rerender(
          <CollapsibleSection
            title="Funil"
            summary="Gargalo em Agendamento em 2 unidades"
            reveal={reveal}
          >
            <p>tabela do funil</p>
          </CollapsibleSection>,
        )
      rerender(true)
      rerender(false)
      rerender(true)

      expect(trigger().getAttribute('aria-expanded')).toBe('true')
      expect(scrollIntoView).toHaveBeenCalledTimes(1)
    })

    it('fechar pelo cabeçalho vale, mesmo revelada', () => {
      Element.prototype.scrollIntoView = vi.fn()
      renderSection({ reveal: true })

      fireEvent.click(trigger())

      expect(trigger().getAttribute('aria-expanded')).toBe('false')
    })
  })
})
