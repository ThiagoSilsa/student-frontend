import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { ConfirmDialog } from './confirm-dialog'

const BASE = {
  open: true,
  onOpenChange: vi.fn(),
  title: 'Excluir unidade',
  description: 'Todos os dados vinculados serão perdidos permanentemente.',
  confirmLabel: 'Sim, excluir',
  cancelLabel: 'Cancelar',
  onConfirm: vi.fn(),
}

/**
 * O componente não tem i18n: todo texto chega por prop, já traduzido pelo
 * consumidor. Uma string escrita aqui dentro não teria onde ser traduzida — foi
 * assim que a palavra "Warning" ficou em inglês nos 31 pontos de uso.
 */
describe('ConfirmDialog — nenhum texto próprio', () => {
  it('no destaque, mostra a descrição e nenhum rótulo além do que recebeu', () => {
    render(<ConfirmDialog {...BASE} bannerDescription />)

    expect(screen.getByText(BASE.description)).toBeTruthy()

    const dialog = screen.getByRole('alertdialog')
    const proprios = dialog.textContent
      ?.replace(BASE.title, '')
      .replace(BASE.description, '')
      .replace(BASE.confirmLabel, '')
      .replace(BASE.cancelLabel, '')
      .trim()

    expect(proprios).toBe('')
  })

  it('sem destaque, mostra a mesma descrição', () => {
    render(<ConfirmDialog {...BASE} />)

    expect(screen.getByText(BASE.description)).toBeTruthy()
  })

  it('o destaque muda a aparência da descrição, não o conteúdo', () => {
    const { unmount } = render(<ConfirmDialog {...BASE} />)
    const comum = screen.getByText(BASE.description).className
    unmount()

    render(<ConfirmDialog {...BASE} bannerDescription />)
    const destacado = screen.getByText(BASE.description).closest('[data-slot]')?.className

    expect(destacado).not.toBe(comum)
    expect(destacado).toContain('border-destructive/50')
    expect(destacado).toContain('bg-destructive/5')
  })

  it('no destaque, a descrição aceita uma lista sem ficar dentro de <p>', () => {
    render(
      <ConfirmDialog
        {...BASE}
        description={
          <ul>
            <li>as conversas</li>
          </ul>
        }
        bannerDescription
      />,
    )

    const list = screen.getByRole('list')
    expect(list.closest('p')).toBeNull()
    // Continua sendo a descrição que o leitor de tela lê com o dialog.
    const describedBy = screen.getByRole('alertdialog').getAttribute('aria-describedby')
    expect(list.closest('[data-slot="alert-dialog-description"]')?.id).toBe(describedBy)
  })
})

describe('ConfirmDialog — o confirmar', () => {
  it('fecha o dialog por padrão', () => {
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn()
    render(<ConfirmDialog {...BASE} onOpenChange={onOpenChange} onConfirm={onConfirm} />)

    fireEvent.click(screen.getByRole('button', { name: BASE.confirmLabel }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('com keepOpenOnConfirm, deixa o fechamento para quem chama', () => {
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn()
    render(
      <ConfirmDialog
        {...BASE}
        onOpenChange={onOpenChange}
        onConfirm={onConfirm}
        keepOpenOnConfirm
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: BASE.confirmLabel }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe('ConfirmDialog — a ação no ar', () => {
  it('o Esc fecha o dialog parado', () => {
    const onOpenChange = vi.fn()
    render(<ConfirmDialog {...BASE} onOpenChange={onOpenChange} />)

    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' })

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('com o isLoading, o Esc e o clique fora não fecham o dialog', () => {
    const onOpenChange = vi.fn()
    render(<ConfirmDialog {...BASE} onOpenChange={onOpenChange} isLoading closeOnOverlayClick />)

    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' })
    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]')
    if (!overlay) throw new Error('overlay não encontrado')
    fireEvent.click(overlay)

    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
