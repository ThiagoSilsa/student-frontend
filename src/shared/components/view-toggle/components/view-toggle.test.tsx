import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

// i18n de verdade: os botões são achados pelo rótulo.
import i18n from '#/i18n'

import { ViewToggle } from './view-toggle'

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('ViewToggle', () => {
  it('troca entre cards e lista', () => {
    const onChange = vi.fn()
    render(<ViewToggle value="list" onChange={onChange} />)

    fireEvent.click(screen.getByRole('radio', { name: 'Cards' }))

    expect(onChange).toHaveBeenCalledWith('grid')
  })

  it('clicar no botão já ligado não deixa a tela sem visualização', () => {
    const onChange = vi.fn()
    render(<ViewToggle value="list" onChange={onChange} />)

    fireEvent.click(screen.getByRole('radio', { name: 'Lista' }))

    expect(onChange).not.toHaveBeenCalled()
  })

  it('nomeia o grupo para o leitor de tela', () => {
    render(<ViewToggle value="grid" onChange={vi.fn()} />)

    expect(screen.getByRole('radiogroup', { name: 'Visualização' })).toBeTruthy()
  })
})
