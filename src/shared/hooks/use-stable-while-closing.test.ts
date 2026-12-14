import { describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'

import { useStableWhileClosing } from './use-stable-while-closing'

/** Props do cenário: um valor nulável (o estado que o pai zera) + o `open`. */
type Props = { value: string | null; open: boolean }

/** Monta o hook com props tipadas, permitindo rerender com `value: null`. */
function setup(initialProps: Props) {
  return renderHook(({ value, open }: Props) => useStableWhileClosing(value, open), {
    initialProps,
  })
}

describe('useStableWhileClosing', () => {
  it('devolve o valor atual enquanto aberto', () => {
    const { result, rerender } = setup({ value: 'lead-1', open: true })

    expect(result.current).toBe('lead-1')

    rerender({ value: 'lead-2', open: true })
    expect(result.current).toBe('lead-2')
  })

  it('preserva o último valor visto aberto quando o pai zera o estado ao fechar', () => {
    const { result, rerender } = setup({ value: 'lead-1', open: true })

    // Fechamento típico: o pai fecha e zera o estado no mesmo render.
    rerender({ value: null, open: false })

    expect(result.current).toBe('lead-1')
  })

  it('mantém o valor congelado enquanto permanece fechado', () => {
    const { result, rerender } = setup({ value: 'lead-1', open: true })

    rerender({ value: null, open: false })
    rerender({ value: null, open: false })

    expect(result.current).toBe('lead-1')
  })

  it('volta a acompanhar o valor ao reabrir', () => {
    const { result, rerender } = setup({ value: 'lead-1', open: true })

    rerender({ value: null, open: false })
    expect(result.current).toBe('lead-1')

    rerender({ value: 'lead-2', open: true })
    expect(result.current).toBe('lead-2')
  })

  it('funciona com booleanos (ex.: modo de edição / carregando)', () => {
    const { result, rerender } = renderHook(
      ({ value, open }: { value: boolean; open: boolean }) => useStableWhileClosing(value, open),
      { initialProps: { value: true, open: true } },
    )

    // Ao fechar, o pai reseta o modo de edição — não pode trocar o conteúdo.
    rerender({ value: false, open: false })

    expect(result.current).toBe(true)
  })
})
