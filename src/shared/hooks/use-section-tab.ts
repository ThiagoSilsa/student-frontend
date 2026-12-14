// Router
import { useNavigate, useSearch } from '@tanstack/react-router'
import { z } from 'zod'

// Types
import type { SectionTabChangeOptions } from '../types/section-tab.types'

/**
 * Fragmento de `validateSearch` para a seção aberta.
 *
 * Espalhe no esquema da rota: `z.object({ ...sectionTabSearch, ... })`.
 *
 * É `z.string()`, e não um `z.enum` com as seções: enumerá-las aqui criaria uma
 * segunda lista para manter em sincronia com a que a página monta — e é a da
 * página que sabe o que aquele cargo pode ver. Quem decide o que vale é
 * `resolveSectionTab`, num lugar só. O que nem é texto (o roteador lê
 * `?tab=1` como número) vira seção ausente, em vez de derrubar a rota.
 */
export const sectionTabSearch = {
  tab: z.string().optional().catch(undefined),
}

/** A seção do endereço e como gravá-la lá. */
export type SectionTabBinding = {
  tab?: string
  onTabChange: (tab: string, options?: SectionTabChangeOptions) => void
}

/**
 * Liga a seção aberta ao endereço.
 *
 * Existe para ser usado **na rota**, e não na página: com a leitura da URL
 * dentro da página, montá-la em teste exigiria a árvore de rotas inteira —
 * inclusive nos testes que só conferem o recorte de abas por permissão.
 *
 * Navega sem `from`: o hook não conhece a rota que o usa, e o destino é sempre
 * a própria. Empurra no histórico em vez de substituir, para que voltar desfaça
 * a troca de aba como desfaz qualquer outra navegação; com `replace`, a página
 * troca um endereço que ela mesma resolveu, sem deixar o antigo no histórico.
 *
 * Os demais parâmetros são preservados — filtros e paginação não podem sumir
 * porque alguém trocou de aba.
 *
 * @returns O que a página espera receber por prop.
 */
export function useSectionTab(): SectionTabBinding {
  const navigate = useNavigate()
  // Sem `strict`, o roteador só tipa o que alguma rota declara; até a primeira
  // rota com `sectionTabSearch`, a seção é lida e conferida aqui.
  const search: { tab?: unknown } = useSearch({ strict: false })
  const tab = typeof search.tab === 'string' ? search.tab : undefined

  return {
    tab,
    onTabChange: (next, options) => {
      const withTab = (prev: Record<string, unknown>) => ({ ...prev, tab: next })
      void navigate({
        to: '.',
        // Pelo mesmo motivo da leitura: nenhuma rota declara `tab` ainda, e o
        // roteador recusaria o parâmetro que só este hook conhece.
        search: withTab as never,
        replace: options?.replace,
      })
    },
  }
}
