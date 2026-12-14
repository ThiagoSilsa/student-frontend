import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { listPageSearchSchema, stripListPageDefaults } from './list-page-search.lib'

import type { ListPageSearch } from '#/shared/types/list-page-search.types'

const OPTIONS = [10, 20] as const

/** Uma tela de exemplo, com as opções 10 e 20 e o padrão 20. */
const schema = listPageSearchSchema({ name: z.string().optional() }, (limit) =>
  limit === 10 || limit === 20 ? limit : OPTIONS[1],
)

describe('listPageSearchSchema', () => {
  it('entrega os campos da tela com a página corrigida', () => {
    expect(schema.parse({ name: 'ana', limit: '10', offset: '30' })).toEqual({
      name: 'ana',
      limit: 10,
      offset: 30,
    })
  })

  it('corrige o offset com o limit que ficou, e não com o da URL', () => {
    expect(schema.parse({ limit: '15', offset: '15' })).toEqual({ limit: 20, offset: 0 })
    expect(schema.parse({ limit: '15', offset: '45' })).toEqual({ limit: 20, offset: 40 })
  })

  it('sem página na URL, abre na primeira do padrão', () => {
    expect(schema.parse({})).toEqual({ limit: 20, offset: 0 })
    expect(schema.parse({ offset: '-5' })).toEqual({ limit: 20, offset: 0 })
  })

  it('mantém a correção quando a tela estende o esquema', () => {
    expect(schema.extend({ tab: z.string().optional() }).parse({ offset: '25' })).toEqual({
      limit: 20,
      offset: 20,
    })
  })
})

describe('stripListPageDefaults', () => {
  const strip = stripListPageDefaults<ListPageSearch & { name?: string }>(20)
  const write = (search: ListPageSearch & { name?: string }) =>
    strip({ search, next: (current) => current })

  it('tira a página que vale o padrão', () => {
    expect(write({ name: 'ana', limit: 20, offset: 0 })).toEqual({ name: 'ana' })
  })

  it('mantém a página que difere do padrão', () => {
    expect(write({ limit: 10, offset: 0 })).toEqual({ limit: 10 })
    expect(write({ limit: 20, offset: 40 })).toEqual({ offset: 40 })
  })
})
