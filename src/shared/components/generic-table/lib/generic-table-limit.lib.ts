// Validation
import type { z } from 'zod'

// Constants
import { GENERIC_TABLE_LIMIT_OPTIONS } from '../constants/generic-table.constants'

// Lib
import { listPageSearchSchema } from '#/shared/lib/list-page-search.lib'

// Types
import type { GenericTableLimit } from '../types/generic-table.types'

/**
 * Tamanho de página que uma tela com `GenericTable` aceita da URL.
 *
 * Um endereço editado à mão ou guardado de antes pode trazer um `limit` que o
 * seletor não oferece, como `limit=15` ou `limit=60`. O seletor ficava em
 * branco, a API cortava em 50 e a paginação, que calcula o `offset` com o
 * valor da URL, pulava registros. Fora das opções, volta ao padrão da tela.
 *
 * @param limit O valor lido da URL
 * @param fallback O padrão da tela, entre as opções do seletor
 * @returns Um tamanho entre as opções do seletor
 */
export function normalizeGenericTableLimit(
  limit: number | undefined,
  fallback: GenericTableLimit,
): GenericTableLimit {
  return GENERIC_TABLE_LIMIT_OPTIONS.find((option) => option === limit) ?? fallback
}

/**
 * O `validateSearch` de uma tela com `GenericTable`: os campos dela, o `limit`
 * de volta às opções (`normalizeGenericTableLimit`) e o `offset` no passo dele
 * (`listPageSearchSchema`). A rota junta `stripListPageDefaults` com o mesmo
 * padrão, para a URL não levar o que vale o padrão.
 *
 * @param shape Os outros campos da busca da tela
 * @param fallback O padrão da tela, entre as opções do seletor
 * @returns O esquema da busca
 */
export function genericTableSearchSchema<TShape extends z.ZodRawShape>(
  shape: TShape,
  fallback: GenericTableLimit,
) {
  return listPageSearchSchema(shape, (limit) => normalizeGenericTableLimit(limit, fallback))
}
