import { describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'

import { useFlashcardsSearch } from './use-flashcards-search'

/* Abrir e fechar disciplinas do baralho não leva a página ao topo (ADR 0001, adendo de 2026-12-16). */

const navigate = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  getRouteApi: () => ({ useSearch: () => ({}), useNavigate: () => navigate }),
}))

describe('useFlashcardsSearch (regras de Flashcards, §2.4)', () => {
  it('grava as disciplinas abertas sem empilhar no histórico e sem rolar a página', () => {
    const { result } = renderHook(() => useFlashcardsSearch())

    result.current.setOpen(['d1'])

    expect(navigate).toHaveBeenCalledWith(
      expect.objectContaining({ replace: true, resetScroll: false }),
    )
  })
})
