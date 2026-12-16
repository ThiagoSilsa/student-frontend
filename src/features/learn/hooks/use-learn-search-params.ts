// React
import { useCallback } from 'react'

// Router
import { getRouteApi } from '@tanstack/react-router'

// Constants
import { KEEP_SCROLL_NAVIGATION } from '#/shared/constants/screen-state-navigation.constant'

// Types
import type { LearnSearchParams } from '../schemas/learn-search.schema'

/** Se a troca leva a página ao topo (outro assunto) ou mantém o lugar (o resto da tela). */
export type LearnScroll = 'keep' | 'top'

const route = getRouteApi('/_private/learn')

/**
 * O endereço do Aprendizado (regras de Aprendizado, §2.3, §6.1 e §7.3): o
 * assunto, o modo, o resumo a abrir e a busca.
 *
 * A troca substitui o histórico. Abrir e fechar disciplinas, buscar e trocar
 * entre resumo e mapa mantêm a rolagem (ADR 0001, adendo de 2026-12-16); abrir
 * outro assunto leva ao topo, onde ele começa.
 *
 * @returns O endereço lido e a troca.
 */
export function useLearnSearchParams() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const update = useCallback(
    (next: LearnSearchParams, scroll: LearnScroll = 'keep') => {
      void navigate({
        search: next,
        ...(scroll === 'keep' ? KEEP_SCROLL_NAVIGATION : { replace: true }),
      })
    },
    [navigate],
  )

  return { search, update }
}
