// Validation
import type { z } from 'zod'

// Constants
import { ENTITY_LIST_LIMIT_OPTIONS } from '../constants/entity-list.constants'

// Lib
import { listPageSearchSchema } from '#/shared/lib/list-page-search.lib'

// Types
import type { EntityListLimit } from '../types/entity-list.types'

/**
 * Tamanho de página que uma tela com `EntityList` aceita da URL.
 *
 * Um endereço guardado de antes pode trazer `limit=60`, que a API corta em 50
 * e que o seletor não oferece mais: o seletor ficava em branco e a página
 * pulava registros. Fora das opções, volta ao padrão da tela.
 *
 * @param limit O valor lido da URL
 * @param fallback O padrão da tela, entre as opções do seletor
 * @returns Um tamanho entre as opções do seletor
 */
export function normalizeEntityListLimit(
  limit: number | undefined,
  fallback: EntityListLimit,
): EntityListLimit {
  return ENTITY_LIST_LIMIT_OPTIONS.find((option) => option === limit) ?? fallback
}

/**
 * O `validateSearch` de uma tela com `EntityList`: os campos dela, o `limit` de
 * volta às opções (`normalizeEntityListLimit`) e o `offset` no passo dele
 * (`listPageSearchSchema`). A rota junta `stripListPageDefaults` com o mesmo
 * padrão, para a URL não levar o que vale o padrão.
 *
 * @param shape Os outros campos da busca da tela
 * @param fallback O padrão da tela, entre as opções do seletor
 * @returns O esquema da busca
 */
export function entityListSearchSchema<TShape extends z.ZodRawShape>(
  shape: TShape,
  fallback: EntityListLimit,
) {
  return listPageSearchSchema(shape, (limit) => normalizeEntityListLimit(limit, fallback))
}
