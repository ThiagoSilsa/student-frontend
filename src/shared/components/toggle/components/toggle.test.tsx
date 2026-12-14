import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

// Components
import { Toggle } from './toggle'

const items = [
  { id: '1h', label: '1 h' },
  { id: '24h', label: '24 h' },
]

describe('Toggle', () => {
  it('dá ao grupo o nome que a tela passou', () => {
    render(<Toggle items={items} value="24h" onChange={vi.fn()} ariaLabel="Período" />)

    expect(screen.getByRole('radiogroup', { name: 'Período' })).toBeTruthy()
  })

  it('sem nome, o grupo fica sem aria-label', () => {
    render(<Toggle items={items} value="24h" onChange={vi.fn()} />)

    expect(screen.getByRole('radiogroup').getAttribute('aria-label')).toBeNull()
  })

  it('escolher outro item avisa com o id dele, e o já escolhido não avisa', () => {
    const onChange = vi.fn()
    render(<Toggle items={items} value="24h" onChange={onChange} ariaLabel="Período" />)

    fireEvent.click(screen.getByRole('radio', { name: '1 h' }))
    fireEvent.click(screen.getByRole('radio', { name: '24 h' }))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('1h')
  })
})
