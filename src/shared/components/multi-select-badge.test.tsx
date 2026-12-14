import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { RefreshCw } from 'lucide-react'

import { MultiSelect } from './multi-select'

import type { MultiSelectOption } from './multi-select'

const OPTIONS: MultiSelectOption[] = [
  { id: 'curso-a', label: 'Vendas', badge: { label: 'Ativa', tone: 'primary' } },
  { id: 'curso-b', label: 'Vendas 2025', badge: { label: 'Anterior', tone: 'muted' } },
  { id: 'curso-c', label: 'Renovação', badge: { label: 'Rematrícula', icon: RefreshCw } },
  { id: 'curso-d', label: 'Parcerias' },
]

/** Abre a lista pelo gatilho, que mostra o placeholder enquanto nada foi escolhido. */
function openList() {
  fireEvent.click(screen.getByRole('button', { name: /Escolha/ }))
}

function renderSelect(value: string[] = [], onChange = vi.fn()) {
  render(
    <MultiSelect
      options={OPTIONS}
      value={value}
      onChange={onChange}
      placeholder="Escolha"
      optional
    />,
  )
  return onChange
}

describe('MultiSelect — selo da opção', () => {
  it('mostra o selo depois do rótulo, na mesma linha da opção', () => {
    renderSelect()
    openList()

    const option = screen.getByText('Vendas').closest('button')
    const badge = screen.getByText('Ativa')

    expect(option?.contains(badge)).toBe(true)
    // O rótulo vem antes do selo.
    expect(option?.textContent).toBe('VendasAtiva')
  })

  it('pinta cada tom com as suas cores e usa o contorno quando o tom falta', () => {
    renderSelect()
    openList()

    expect(screen.getByText('Ativa').className).toContain('border-primary')
    expect(screen.getByText('Ativa').className).toContain('bg-primary/10')
    expect(screen.getByText('Anterior').className).toContain('bg-muted')
    expect(screen.getByText('Anterior').className).toContain('text-muted-foreground')
    expect(screen.getByText('Rematrícula').className).toContain('border-border')
    expect(screen.getByText('Rematrícula').className).toContain('text-foreground')
  })

  it('desenha o ícone do selo escondido do leitor de tela', () => {
    renderSelect()
    openList()

    const icon = screen.getByText('Rematrícula').querySelector('svg')

    expect(icon).not.toBeNull()
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByText('Ativa').querySelector('svg')).toBeNull()
  })

  it('deixa a opção sem selo como era, só com o rótulo', () => {
    renderSelect()
    openList()

    const option = screen.getByText('Parcerias').closest('button')

    expect(option?.textContent).toBe('Parcerias')
    expect(option?.querySelector('[data-slot="badge"]')).toBeNull()
  })

  it('escolhe a opção pelo id ao clicar na linha com selo', () => {
    const onChange = renderSelect()
    openList()

    fireEvent.click(screen.getByText('Vendas 2025'))

    expect(onChange).toHaveBeenCalledWith(['curso-b'])
  })

  it('mostra o selo também na etiqueta do escolhido', () => {
    renderSelect(['curso-a'])

    const chip = screen
      .getByRole('button', { name: 'Vendas (Ativa) ✕' })
      .closest('[data-slot="badge"]')
    const badge = screen.getByText('Ativa')

    expect(chip?.textContent).toBe('VendasAtiva')
    expect(chip?.contains(badge)).toBe(true)
    expect(badge.className).toContain('bg-primary/10')
  })

  it('separa dois itens de mesmo nome pelo selo, na etiqueta e no nome acessível', () => {
    const sameName: MultiSelectOption[] = [
      { id: 'curso-a', label: 'Captação', badge: { label: 'Ativa', tone: 'primary' } },
      { id: 'curso-b', label: 'Captação', badge: { label: 'Anterior', tone: 'muted' } },
    ]
    const onChange = vi.fn()

    render(
      <MultiSelect
        options={sameName}
        value={['curso-a', 'curso-b']}
        onChange={onChange}
        placeholder="Escolha"
        optional
      />,
    )

    const active = screen.getByRole('button', { name: 'Captação (Ativa) ✕' })
    const previous = screen.getByRole('button', { name: 'Captação (Anterior) ✕' })

    expect(active.closest('[data-slot="badge"]')?.textContent).toBe('CaptaçãoAtiva')
    expect(previous.closest('[data-slot="badge"]')?.textContent).toBe('CaptaçãoAnterior')

    fireEvent.click(previous)

    expect(onChange).toHaveBeenCalledWith(['curso-a'])
  })

  it('deixa a etiqueta da opção sem selo só com o rótulo', () => {
    renderSelect(['curso-d'])

    const chip = screen.getByRole('button', { name: 'Parcerias ✕' }).closest('[data-slot="badge"]')

    expect(chip?.textContent).toBe('Parcerias')
    expect(chip?.querySelector('[data-slot="badge"]')).toBeNull()
  })
})
