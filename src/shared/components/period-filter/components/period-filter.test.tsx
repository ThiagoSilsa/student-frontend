import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

// Components
import { PeriodFilter } from './period-filter'

// Types
import type { PeriodFilterProps } from '../types/period-filter.types'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'pt-BR' } }),
}))

/** Monta o controle e abre a lista de atalhos pelo teclado, como o Radix aceita no jsdom. */
async function openShortcuts(props: Partial<PeriodFilterProps<'all' | '3m'>> = {}) {
  render(
    <PeriodFilter
      options={['all', '3m']}
      value="3m"
      onChange={vi.fn()}
      customPeriod={null}
      onCustomPeriodChange={vi.fn()}
      {...props}
    />,
  )
  fireEvent.keyDown(screen.getByRole('combobox', { name: 'label' }), { key: 'ArrowDown' })
  return screen.findByRole('listbox')
}

describe('PeriodFilter', () => {
  it('por padrão, a lista de atalhos abre por cima do seletor (item-aligned)', async () => {
    const listbox = await openShortcuts()

    expect(listbox.closest('[data-radix-popper-content-wrapper]')).toBeNull()
  })

  it('com selectPosition="popper", a lista de atalhos abre abaixo do seletor', async () => {
    const listbox = await openShortcuts({ selectPosition: 'popper' })

    expect(listbox.closest('[data-radix-popper-content-wrapper]')).not.toBeNull()
    expect(listbox.closest('[data-side]')?.getAttribute('data-side')).toBe('bottom')
  })
})
