import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'

import { CopyButton } from './copy-button'

// Constants
import { COPIED_FEEDBACK_MS } from '../constants/copy-button.constants'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))
vi.mock('sonner', () => ({ toast }))

const copyToClipboard = vi.hoisted(() => vi.fn<(text: string) => Promise<boolean>>())
vi.mock('#/shared/lib/copy-to-clipboard', () => ({ copyToClipboard }))

/** Clica e deixa a cópia (assíncrona) terminar. */
async function click() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'))
  })
}

describe('CopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    // A última cópia é do módulo: deixa o ✓ sumir antes do próximo teste.
    vi.advanceTimersByTime(COPIED_FEEDBACK_MS)
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('copia o texto, avisa e mostra o ✓ por 2 s', async () => {
    copyToClipboard.mockResolvedValue(true)
    render(<CopyButton value="https://wa.me/5521998765432" label="Copiar link" />)

    expect(screen.getByRole('button', { name: 'Copiar link' })).toBeTruthy()

    await click()

    expect(copyToClipboard).toHaveBeenCalledWith('https://wa.me/5521998765432')
    expect(toast.success).toHaveBeenCalledWith('copy.done')
    expect(screen.getByRole('button', { name: 'copy.done-short' })).toBeTruthy()

    act(() => vi.advanceTimersByTime(COPIED_FEEDBACK_MS))

    expect(screen.getByRole('button', { name: 'Copiar link' })).toBeTruthy()
  })

  it('clique seguido reinicia a contagem do ✓', async () => {
    copyToClipboard.mockResolvedValue(true)
    render(<CopyButton value="x" label="Copiar link" />)

    await click()
    act(() => vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 500))
    await click()
    act(() => vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 500))

    expect(screen.getByRole('button', { name: 'copy.done-short' })).toBeTruthy()

    act(() => vi.advanceTimersByTime(500))

    expect(screen.getByRole('button', { name: 'Copiar link' })).toBeTruthy()
  })

  it('o ✓ some quando o texto muda: o novo não foi copiado', async () => {
    copyToClipboard.mockResolvedValue(true)
    const { rerender } = render(<CopyButton value="a" label="Copiar link" />)

    await click()
    rerender(<CopyButton value="b" label="Copiar link" />)

    expect(screen.getByRole('button', { name: 'Copiar link' })).toBeTruthy()
  })

  it('copiar outro campo tira o ✓ do primeiro: a área de transferência guarda um só', async () => {
    copyToClipboard.mockResolvedValue(true)
    render(
      <>
        <CopyButton value="https://x/webhook" label="Copiar URL" />
        <CopyButton value="token-1" label="Copiar token" />
      </>,
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar URL' }))
    })
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar token' }))
    })

    expect(screen.getByRole('button', { name: 'Copiar URL' })).toBeTruthy()
    expect(screen.getAllByRole('button', { name: 'copy.done-short' })).toHaveLength(1)
    expect(copyToClipboard).toHaveBeenLastCalledWith('token-1')
  })

  it('a falha avisa e não mostra o ✓', async () => {
    copyToClipboard.mockResolvedValue(false)
    render(<CopyButton value="x" label="Copiar link" />)

    await click()

    expect(toast.error).toHaveBeenCalledWith('copy.failed')
    expect(toast.success).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Copiar link' })).toBeTruthy()
  })

  it('desligado não copia', async () => {
    render(<CopyButton value="" label="Copiar link" disabled />)

    expect(screen.getByRole('button')).toHaveProperty('disabled', true)

    await click()

    expect(copyToClipboard).not.toHaveBeenCalled()
  })
})
