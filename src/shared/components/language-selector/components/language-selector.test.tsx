import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { LanguageSelector } from './language-selector'

// Mocks
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('#/app/providers/language-provider', () => ({
  useLanguagePreference: () => ({
    language: 'pt',
    override: null,
    setLanguage: vi.fn(),
  }),
}))

// ---------------------------------------------------------------------------
// LanguageSelector
// ---------------------------------------------------------------------------
describe('LanguageSelector', () => {
  it('should show the "Padrão" option on the select appearance', () => {
    render(<LanguageSelector />)

    expect(screen.getByRole('combobox', { name: 'label' }).textContent).toContain('follow-browser')
  })

  /*
    O botão discreto mostra o idioma em uso, mesmo quando ele vem do navegador:
    "Padrão" ali não diria qual idioma a tela está.
  */
  it('should show the short code of the language in use on the ghost appearance', () => {
    render(<LanguageSelector appearance="ghost" />)

    const trigger = screen.getByRole('combobox', { name: 'label' })

    expect(trigger.textContent).toBe('short.pt')
  })
})
