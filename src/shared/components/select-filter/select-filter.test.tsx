import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { SelectFilter } from './select-filter'

const SINGLE = [{ id: 'google', name: 'google' }]

describe('SelectFilter', () => {
  it('com uma opção só, trava nela e mostra o nome dela', () => {
    render(<SelectFilter options={SINGLE} onValueChange={vi.fn()} placeholder="Origem" />)

    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveProperty('disabled', true)
    expect(trigger.textContent).toContain('google')
  })

  it('com duas opções, deixa escolher', () => {
    render(
      <SelectFilter
        options={[...SINGLE, { id: 'meta', name: 'meta' }]}
        onValueChange={vi.fn()}
        placeholder="Origem"
      />,
    )

    expect(screen.getByRole('combobox')).toHaveProperty('disabled', false)
  })

  // As opções que não cobrem todas as linhas: "todas" é mais do que a única.
  it('sem a trava, a opção única continua escolhível e nada aparece como escolhido', () => {
    render(
      <SelectFilter
        options={SINGLE}
        onValueChange={vi.fn()}
        placeholder="Origem"
        lockSingleOption={false}
      />,
    )

    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveProperty('disabled', false)
    expect(trigger.textContent).toContain('Origem')
    expect(trigger.textContent).not.toContain('google')
  })

  it('dá ao gatilho o nome acessível pedido', () => {
    render(
      <SelectFilter
        options={[...SINGLE, { id: 'meta', name: 'meta' }]}
        onValueChange={vi.fn()}
        ariaLabel="Filtrar por origem"
      />,
    )

    expect(screen.getByRole('combobox', { name: 'Filtrar por origem' })).toBeTruthy()
  })

  it('desligado, não abre e mostra o texto de espera, e não a trava de opção única', () => {
    render(
      <SelectFilter
        options={[]}
        onValueChange={vi.fn()}
        placeholder="Escolha uma pipeline"
        lockSingleOption={false}
        disabled
      />,
    )

    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveProperty('disabled', true)
    expect(trigger.textContent).toContain('Escolha uma pipeline')
    expect(trigger.className).not.toContain('disabled:opacity-100')
  })
})
