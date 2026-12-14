import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { ThemeToggle } from './theme-toggle'

// Mocks
const mockSetTheme = vi.fn()
const mockTheme = vi.fn(() => 'dark')

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: mockTheme(), resolvedTheme: mockTheme(), setTheme: mockSetTheme }),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

// ---------------------------------------------------------------------------
// ThemeToggle
// ---------------------------------------------------------------------------
describe('ThemeToggle', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should keep the switch as the default appearance', () => {
    render(<ThemeToggle />)

    expect(screen.getByRole('switch')).toBeDefined()
  })

  // O botão diz para onde o clique leva, e não o tema de agora.
  it('should name the theme the icon button switches to', () => {
    mockTheme.mockReturnValue('dark')
    render(<ThemeToggle appearance="icon" />)

    fireEvent.click(screen.getByRole('button', { name: 'theme.toLight' }))

    expect(mockSetTheme).toHaveBeenCalledWith('light')
  })

  it('should switch to dark from the light theme', () => {
    mockTheme.mockReturnValue('light')
    render(<ThemeToggle appearance="icon" />)

    fireEvent.click(screen.getByRole('button', { name: 'theme.toDark' }))

    expect(mockSetTheme).toHaveBeenCalledWith('dark')
  })
})
