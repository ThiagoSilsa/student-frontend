import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { SearchableSelect } from './searchable-select'

import type { SearchableSelectProps } from './searchable-select'

const OPTIONS = [
  { id: 'u-1', label: 'Unidade Méier' },
  { id: 'u-2', label: 'Unidade Niterói Centro' },
  { id: 'u-3', label: 'Unidade Barra' },
]

function renderSelect(props: Partial<SearchableSelectProps> = {}) {
  const onChange = vi.fn()
  render(
    <SearchableSelect
      options={OPTIONS}
      value=""
      onChange={onChange}
      noneLabel="Nenhuma"
      searchPlaceholder="Buscar unidade"
      emptyLabel="Nenhuma unidade com esse nome."
      {...props}
    />,
  )
  return { onChange, trigger: screen.getByRole('button', { name: /Nenhuma|Unidade|u-9/ }) }
}

describe('SearchableSelect', () => {
  it('mostra "Nenhuma" no gatilho sem escolha', () => {
    const { trigger } = renderSelect()

    expect(trigger.textContent).toBe('Nenhuma')
  })

  it('mostra o rótulo da opção escolhida', () => {
    const { trigger } = renderSelect({ value: 'u-2' })

    expect(trigger.textContent).toBe('Unidade Niterói Centro')
  })

  it('mostra o rótulo de reserva do valor que não está entre as opções', () => {
    renderSelect({ value: 'u-9', fallbackLabel: 'Unidade Antiga' })

    expect(screen.getByRole('button', { name: 'Unidade Antiga' })).toBeTruthy()
  })

  it('põe "Nenhuma" no topo da lista e marca a escolhida', () => {
    const { trigger } = renderSelect({ value: 'u-3' })
    fireEvent.click(trigger)

    const options = screen.getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'Nenhuma',
      'Unidade Méier',
      'Unidade Niterói Centro',
      'Unidade Barra',
    ])
    expect(
      screen.getByRole('option', { name: 'Unidade Barra' }).getAttribute('aria-selected'),
    ).toBe('true')
  })

  it('busca sem acento e sem caixa, e esconde "Nenhuma" durante a busca', () => {
    const { trigger } = renderSelect()
    fireEvent.click(trigger)

    fireEvent.change(screen.getByPlaceholderText('Buscar unidade'), {
      target: { value: 'NITEROI' },
    })

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Unidade Niterói Centro',
    ])
  })

  it('avisa quando a busca não acha nada', () => {
    const { trigger } = renderSelect()
    fireEvent.click(trigger)

    fireEvent.change(screen.getByPlaceholderText('Buscar unidade'), { target: { value: 'tijuca' } })

    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('Nenhuma unidade com esse nome.')).toBeTruthy()
  })

  it('escolhe e fecha a lista', () => {
    const { trigger, onChange } = renderSelect()
    fireEvent.click(trigger)

    fireEvent.click(screen.getByRole('option', { name: 'Unidade Méier' }))

    expect(onChange).toHaveBeenCalledWith('u-1')
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('volta ao vazio pela entrada "Nenhuma"', () => {
    const { trigger, onChange } = renderSelect({ value: 'u-1' })
    fireEvent.click(trigger)

    fireEvent.click(screen.getByRole('option', { name: 'Nenhuma' }))

    expect(onChange).toHaveBeenCalledWith('')
  })

  it('reabre com a busca zerada', () => {
    const { trigger } = renderSelect()
    fireEvent.click(trigger)
    fireEvent.change(screen.getByPlaceholderText('Buscar unidade'), { target: { value: 'barra' } })

    fireEvent.click(trigger)
    fireEvent.click(trigger)

    expect(screen.getByPlaceholderText<HTMLInputElement>('Buscar unidade').value).toBe('')
    expect(screen.getAllByRole('option')).toHaveLength(4)
  })

  it('não diz que a busca falhou com a lista vazia e nada buscado', () => {
    const { trigger } = renderSelect({ options: [] })
    fireEvent.click(trigger)

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Nenhuma'])
    expect(screen.queryByText('Nenhuma unidade com esse nome.')).toBeNull()
  })

  it('escolhe pelo Enter o primeiro que a busca achou', () => {
    const { trigger, onChange } = renderSelect()
    fireEvent.click(trigger)
    const search = screen.getByPlaceholderText('Buscar unidade')

    fireEvent.change(search, { target: { value: 'meier' } })
    fireEvent.keyDown(search, { key: 'Enter' })

    expect(onChange).toHaveBeenCalledWith('u-1')
  })

  it('anda pelas opções com as setas, e volta à busca de cima da primeira', () => {
    const { trigger } = renderSelect()
    fireEvent.click(trigger)
    const search = screen.getByPlaceholderText('Buscar unidade')

    fireEvent.keyDown(search, { key: 'ArrowDown' })
    expect(document.activeElement?.textContent).toBe('Nenhuma')

    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowDown' })
    expect(document.activeElement?.textContent).toBe('Unidade Méier')

    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowUp' })
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(search)
  })

  it('anuncia o rótulo do campo junto com o valor escolhido', () => {
    render(
      <>
        <span id="unit-label">Unidade</span>
        <SearchableSelect
          id="unit"
          aria-labelledby="unit-label"
          options={OPTIONS}
          value="u-3"
          onChange={vi.fn()}
          searchPlaceholder="Buscar unidade"
          emptyLabel="Nenhuma unidade com esse nome."
        />
      </>,
    )

    expect(screen.getByRole('button', { name: 'Unidade Unidade Barra' })).toBeTruthy()
  })
})
