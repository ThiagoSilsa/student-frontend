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
    setLanguage: vi.fn(),
  }),
}))

// ---------------------------------------------------------------------------
// LanguageSelector
// ---------------------------------------------------------------------------
describe('LanguageSelector', () => {
  it('marca o idioma em uso, sem opção de seguir o navegador (regras de acesso e contas, §7.2)', () => {
    render(<LanguageSelector />)

    const trigger = screen.getByRole('combobox', { name: 'label' })

    expect(trigger.textContent).toContain('short.pt')
    expect(trigger.textContent).not.toContain('follow-browser')
  })

  /*
    O botão discreto mostra só as duas letras do idioma em uso.
  */
  it('should show the short code of the language in use on the ghost appearance', () => {
    render(<LanguageSelector appearance="ghost" />)

    const trigger = screen.getByRole('combobox', { name: 'label' })

    expect(trigger.textContent).toBe('short.pt')
  })
})
