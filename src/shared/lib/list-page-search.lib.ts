// Router
import { stripSearchParams } from '@tanstack/react-router'

// Validation
import { z } from 'zod'

// Lib
import { alignPageOffset } from './page-offset.lib'

// Types
import type { SearchMiddleware } from '@tanstack/react-router'
import type { ListPageSearch } from '#/shared/types/list-page-search.types'

/**
 * O `validateSearch` de uma tela paginada pela URL: os campos da tela, mais o
 * `limit` e o `offset` já corrigidos.
 *
 * O `limit` passa por `normalizeLimit`, que o devolve às opções do seletor da
 * tela. O `offset` é corrigido depois, com o `limit` final
 * (`alignPageOffset`): um campo do esquema não enxerga o outro, e o `offset`
 * certo depende do `limit` que ficou.
 *
 * Quem usa é o helper de cada lista (`genericTableSearchSchema`,
 * `entityListSearchSchema`), com as opções dela.
 *
 * @param shape Os outros campos da busca da tela
 * @param normalizeLimit Devolve o `limit` da URL às opções do seletor
 * @returns O esquema da busca
 */
export function listPageSearchSchema<TShape extends z.ZodRawShape, TLimit extends number>(
  shape: TShape,
  normalizeLimit: (limit: number | undefined) => TLimit,
) {
  return z
    .object({
      ...shape,
      limit: z.coerce.number().optional().catch(undefined).transform(normalizeLimit),
      offset: z.coerce
        .number()
        .optional()
        .catch(undefined)
        .transform((offset) => offset ?? 0),
    })
    .overwrite((search) => {
      // Com os campos da tela genéricos, o TypeScript não enxerga os dois daqui.
      const { limit, offset } = search as unknown as ListPageSearch
      return { ...search, offset: alignPageOffset(offset, limit) }
    })
}

/**
 * Tira da URL o `limit` e o `offset` quando valem o padrão da tela.
 *
 * O `validateSearch` entrega à página o `limit` já com o padrão, e quem navega
 * espalha a busca anterior (`{ ...prev, ...next }`). Sem isto, mudar um filtro
 * num endereço limpo o deixava com `limit=10&offset=0`.
 *
 * @param limit O tamanho de página padrão da tela
 * @returns O middleware para o `search.middlewares` da rota
 */
export function stripListPageDefaults<TSearch extends ListPageSearch>(
  limit: number,
): SearchMiddleware<TSearch> {
  return stripSearchParams<TSearch>({ limit, offset: 0 } as Partial<TSearch>)
}
