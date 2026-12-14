import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { FilterChip } from './filter-chip'
import { FilterChipMenu } from './filter-chip-menu'
import { FiltersPanel } from './filters-panel'

// `t` devolve a chave: o que se afirma aqui é qual texto sai. O número e o
// rótulo, quando entram na frase, vão entre parênteses.
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { count?: number; label?: string }) =>
      options?.count !== undefined
        ? `${key}(${options.count})`
        : options?.label
          ? `${key}(${options.label})`
          : key,
  }),
}))

const UNITS = [
  { id: 'unit-1', name: 'Unidade Centro' },
  { id: 'unit-2', name: 'Unidade Litoral' },
]

describe('FiltersPanel', () => {
  it('sem filtro em uso, o botão não tem selo e o painel não oferece limpar', () => {
    render(
      <FiltersPanel activeCount={0} onClear={vi.fn()}>
        <p>campos</p>
      </FiltersPanel>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'trigger' }))

    expect(screen.getByText('campos')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'clear-all' })).toBeNull()
  })

  it('com filtros em uso, o botão diz quantos e o painel limpa todos', () => {
    const onClear = vi.fn()
    render(
      <FiltersPanel activeCount={3} summary="19 leads" onClear={onClear}>
        <p>campos</p>
      </FiltersPanel>,
    )

    const trigger = screen.getByRole('button', { name: 'trigger-label(3)' })
    expect(trigger.textContent).toContain('3')

    fireEvent.click(trigger)
    expect(screen.getByText('19 leads')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'clear-all' }))
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('com `wide`, o painel de duas colunas fica mais largo; sem ele, na largura padrão', () => {
    const { unmount } = render(
      <FiltersPanel activeCount={0} onClear={vi.fn()} wide>
        <p>campos</p>
      </FiltersPanel>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'trigger' }))
    expect(
      screen.getByText('campos').closest('[data-slot="popover-content"]')?.className,
    ).toContain('w-[min(42rem')
    unmount()

    render(
      <FiltersPanel activeCount={0} onClear={vi.fn()}>
        <p>campos</p>
      </FiltersPanel>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'trigger' }))
    expect(
      screen.getByText('campos').closest('[data-slot="popover-content"]')?.className,
    ).toContain('w-[min(38rem')
  })

  // A ficha de multi-escolha abre o painel por fora do botão.
  it('com a abertura controlada, abre pelo `open` e avisa o fechamento', () => {
    const onOpenChange = vi.fn()
    render(
      <FiltersPanel activeCount={1} onClear={vi.fn()} open onOpenChange={onOpenChange}>
        <p>campos</p>
      </FiltersPanel>,
    )

    expect(screen.getByText('campos')).toBeTruthy()

    fireEvent.keyDown(screen.getByText('campos'), { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})

describe('FilterChip', () => {
  it('sem quem troque o valor, mostra o rótulo e o X tira o filtro', () => {
    const onRemove = vi.fn()
    render(<FilterChip label="Sem contato" onRemove={onRemove} />)

    expect(screen.getByText('Sem contato')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'remove(Sem contato)' }))

    expect(onRemove).toHaveBeenCalledTimes(1)
  })
})

describe('FilterChipMenu', () => {
  it('a ficha abre a lista do filtro, e escolher troca o valor e fecha a lista', () => {
    const onSelect = vi.fn()
    render(
      <FilterChipMenu
        label="Unidade"
        valueLabel="Unidade Centro"
        options={UNITS}
        selectedId="unit-1"
        onSelect={onSelect}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'edit(Unidade): Unidade Centro' }))
    expect(
      screen.getByRole('button', { name: 'Unidade Centro' }).getAttribute('aria-pressed'),
    ).toBe('true')

    fireEvent.click(screen.getByRole('button', { name: 'Unidade Litoral' }))

    expect(onSelect).toHaveBeenCalledWith('unit-2')
    expect(screen.queryByRole('button', { name: 'Unidade Litoral' })).toBeNull()
  })

  it('a opção que ainda pede algo embaixo deixa a lista aberta', () => {
    const onSelect = vi.fn()
    render(
      <FilterChipMenu
        label="Período"
        valueLabel="Últimos 3 meses"
        options={[
          { id: '3m', name: 'Últimos 3 meses' },
          { id: 'custom', name: 'Personalizado' },
        ]}
        selectedId="3m"
        onSelect={onSelect}
        keepOpenOn={['custom']}
        footer={<p>calendário</p>}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'edit(Período): Últimos 3 meses' }))
    fireEvent.click(screen.getByRole('button', { name: 'Personalizado' }))

    expect(onSelect).toHaveBeenCalledWith('custom')
    expect(screen.getByRole('button', { name: 'Personalizado' })).toBeTruthy()
    expect(screen.getByText('calendário')).toBeTruthy()
  })
})
