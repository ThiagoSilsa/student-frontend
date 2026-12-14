import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

// Components
import { PageLayout } from './page-layout'

/**
 * A fórmula que desconta o chrome publicado pelo layout principal. Fica
 * literal no teste porque é o contrato: navbar do mobile + Faixa global.
 */
const CONTENT_HEIGHT = 'calc(100dvh-var(--app-content-offset,0px))'

describe('PageLayout', () => {
  it('não usa min-h-screen: o piso desconta a altura do chrome', () => {
    render(<PageLayout>conteúdo</PageLayout>)

    const layout = screen.getByText('conteúdo')

    expect(layout.className).toContain(`min-h-[${CONTENT_HEIGHT}]`)
    expect(layout.className).not.toContain('min-h-screen')
  })

  it('no modo de altura cheia, a altura é a mesma fórmula do piso', () => {
    render(<PageLayout fill>conteúdo</PageLayout>)

    const layout = screen.getByText('conteúdo')

    // Piso e altura iguais: com o `min-height` menor que a altura, ele voltaria
    // a vencer a conta — que é exatamente o defeito que o `fill` conserta.
    expect(layout.className).toContain(`h-[${CONTENT_HEIGHT}]`)
    expect(layout.className).toContain(`min-h-[${CONTENT_HEIGHT}]`)
  })

  it('preserva a classe extra de quem chama', () => {
    render(<PageLayout className="gap-6">conteúdo</PageLayout>)

    expect(screen.getByText('conteúdo').className).toContain('gap-6')
  })

  it('o respiro de baixo passa da bolinha do chat interno, com piso no de sempre', () => {
    render(<PageLayout>conteúdo</PageLayout>)

    expect(screen.getByText('conteúdo').className).toContain(
      'pb-[max(2.5rem,calc(var(--app-floating-button-space,0px)+1rem))]',
    )
  })

  it('no modo de altura cheia, o respiro de baixo fica no de sempre', () => {
    render(<PageLayout fill>conteúdo</PageLayout>)

    const layout = screen.getByText('conteúdo')

    expect(layout.className).toContain('pb-10')
    expect(layout.className).not.toContain('--app-floating-button-space')
  })
})
