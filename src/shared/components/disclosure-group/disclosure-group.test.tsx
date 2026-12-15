import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { DisclosureGroup } from './components/disclosure-group'

describe('DisclosureGroup', () => {
  it('fechado, mostra o título e o resumo, sem o conteúdo nem aria-controls', () => {
    render(
      <DisclosureGroup title="Português" meta="3 assuntos" open={false} onToggle={() => {}}>
        <p>assuntos</p>
      </DisclosureGroup>,
    )
    const button = screen.getByRole('button', { name: /Português/ })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.hasAttribute('aria-controls')).toBe(false)
    expect(screen.getByText('3 assuntos')).toBeTruthy()
    expect(screen.queryByText('assuntos')).toBeNull()
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
  })

  it('aberto, liga o botão ao conteúdo, no nível de título pedido', () => {
    render(
      <DisclosureGroup title="Português" open onToggle={() => {}} headingLevel={3}>
        <p>assuntos</p>
      </DisclosureGroup>,
    )
    const button = screen.getByRole('button', { name: 'Português' })
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe(
      screen.getByText('assuntos').parentElement?.id,
    )
    expect(screen.getByRole('heading', { level: 3 })).toBeTruthy()
  })

  it('o clique pede para abrir ou fechar', () => {
    const onToggle = vi.fn()
    render(
      <DisclosureGroup title="Português" open={false} onToggle={onToggle}>
        <p>assuntos</p>
      </DisclosureGroup>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Português' }))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })
})
