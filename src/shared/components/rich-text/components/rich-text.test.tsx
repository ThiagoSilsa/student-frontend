import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { RichText } from './rich-text'

// Mocks
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

describe('RichText', () => {
  it('escreve um parágrafo por bloco, com quebra, negrito e figura (regras de Questões, §5.2)', () => {
    const { container } = render(
      <RichText text={'Leia.\n\nUse **Ctrl**\n+ [[fig:tecla-windows]]\n\n[[fig:nova]]'} />,
    )

    const paragraphs = container.querySelectorAll('p')
    expect(paragraphs).toHaveLength(3)
    expect(paragraphs[1].querySelector('br')).not.toBeNull()
    expect(screen.getByText('Ctrl').tagName).toBe('STRONG')
    expect(screen.getByRole('img', { name: 'figure' })).toBeTruthy()
    expect(paragraphs[2].textContent).toBe('unknownFigure')
  })

  it('no modo em linha, escreve tudo num span, e a figura com rótulo mostra o rótulo', () => {
    const { container } = render(
      <RichText as="inline" text="[[fig:tecla-windows|Iniciar]] + Tab" />,
    )

    expect(container.querySelector('p')).toBeNull()
    expect(container.firstElementChild?.tagName).toBe('SPAN')
    expect(screen.getByText('Iniciar')).toBeTruthy()
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('um nome herdado do objeto, como constructor, também é figura desconhecida', () => {
    const { container } = render(<RichText text="[[fig:constructor]] [[fig:to-string]]" />)

    expect(container.textContent).toBe('unknownFigure unknownFigure')
  })
})
