import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

// Components
import { IconLabel } from './icon-label'

describe('IconLabel', () => {
  it('corta o título e a descrição por padrão', () => {
    render(<IconLabel icon={<svg />} title="Telefone" description="(11) 99999-2000" />)

    expect(screen.getByText('Telefone').className).toContain('truncate')
    expect(screen.getByText('(11) 99999-2000').className).toContain('truncate')
  })

  it('com wrap, quebra o título e a descrição em vez de cortar', () => {
    render(
      <IconLabel
        icon={<svg />}
        title="Adiar"
        description="Tira a questão da fila até a data escolhida."
        wrap
      />,
    )

    const title = screen.getByText('Adiar')
    const description = screen.getByText('Tira a questão da fila até a data escolhida.')

    expect(title.className).not.toContain('truncate')
    expect(title.className).toContain('whitespace-normal')
    expect(description.className).not.toContain('truncate')
    expect(description.className).toContain('whitespace-normal')
  })

  it('sem descrição, mostra só o título', () => {
    render(<IconLabel icon={<svg />} title="Instagram" wrap />)

    expect(screen.getByText('Instagram').parentElement?.children).toHaveLength(1)
  })
})
