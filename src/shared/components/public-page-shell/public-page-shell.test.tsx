import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { PublicPageShell } from './public-page-shell'

// Mocks
vi.mock('#/shared/components/logo', () => ({
  Logo: () => <div data-testid="logo">Logo</div>,
}))

vi.mock('#/shared/components/language-selector', () => ({
  LanguageSelector: () => <div data-testid="language-selector">Lang</div>,
}))

vi.mock('#/shared/components/ui/theme-toggle', () => ({
  ThemeToggle: () => <div data-testid="theme-toggle">Theme</div>,
}))

// ---------------------------------------------------------------------------
// PublicPageShell
// ---------------------------------------------------------------------------
describe('PublicPageShell', () => {
  it('should render logo', () => {
    render(
      <PublicPageShell>
        <div />
      </PublicPageShell>,
    )

    expect(screen.getByTestId('logo')).toBeDefined()
  })

  it('should render language selector', () => {
    render(
      <PublicPageShell>
        <div />
      </PublicPageShell>,
    )

    expect(screen.getByTestId('language-selector')).toBeDefined()
  })

  it('should render theme toggle', () => {
    render(
      <PublicPageShell>
        <div />
      </PublicPageShell>,
    )

    expect(screen.getByTestId('theme-toggle')).toBeDefined()
  })

  it('should render the given content', () => {
    render(
      <PublicPageShell>
        <div data-testid="content">Card</div>
      </PublicPageShell>,
    )

    expect(screen.getByTestId('content')).toBeDefined()
  })
})
