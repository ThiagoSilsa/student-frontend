// Vitest
import { describe, expect, it } from 'vitest'

// Testing Library
import { render, screen } from '@testing-library/react'

// i18n
import i18n from '#/i18n'

// Components
import { UnderConstructionPage } from './under-construction-page'

describe('UnderConstructionPage', () => {
  it('mostra o título da página e o aviso de em construção', async () => {
    await i18n.changeLanguage('pt')
    render(<UnderConstructionPage page="questions" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Questões' })).toBeTruthy()
    expect(screen.getByText('Em construção')).toBeTruthy()
  })
})
