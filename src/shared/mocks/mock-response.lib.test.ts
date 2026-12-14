import { describe, expect, it } from 'vitest'
import {
  EMPTY_LIST_ENVELOPE,
  errorResponse,
  jsonResponse,
  noContentResponse,
  paginate,
  paginateRows,
} from './mock-response.lib'

async function readJson(response: Response): Promise<unknown> {
  return response.json()
}

// ---------------------------------------------------------------------------
// jsonResponse / errorResponse / noContentResponse
// ---------------------------------------------------------------------------
describe('mock-response.lib — respostas', () => {
  it('jsonResponse serializa o corpo e marca content-type json', async () => {
    const response = jsonResponse({ ok: true, n: 1 })
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')
    await expect(readJson(response)).resolves.toEqual({ ok: true, n: 1 })
  })

  it('jsonResponse aceita status próprio', () => {
    expect(jsonResponse({}, 201).status).toBe(201)
  })

  it('errorResponse devolve { message } com o status pedido', async () => {
    const response = errorResponse('Não encontrado.', 404)
    expect(response.status).toBe(404)
    await expect(readJson(response)).resolves.toEqual({ message: 'Não encontrado.' })
  })

  it('errorResponse usa 400 como padrão', () => {
    expect(errorResponse('ruim').status).toBe(400)
  })

  it('noContentResponse devolve 204 sem corpo', () => {
    const response = noContentResponse()
    expect(response.status).toBe(204)
    expect(response.body).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// paginateRows
// ---------------------------------------------------------------------------
describe('mock-response.lib — paginateRows', () => {
  const rows = Array.from({ length: 25 }, (_, index) => index)

  it('usa limit 10 e offset 0 como padrão e mantém o total', async () => {
    const result = paginateRows(rows, new URLSearchParams())
    expect(result.data).toEqual(rows.slice(0, 10))
    expect(result.count).toBe(25)
    expect(result.offset).toBe(0)
    expect(result.limit).toBe(10)
  })

  it('respeita limit/offset informados na query', () => {
    const search = new URLSearchParams({ limit: '5', offset: '10' })
    const result = paginateRows(rows, search)
    expect(result.data).toEqual(rows.slice(10, 15))
    expect(result.offset).toBe(10)
    expect(result.limit).toBe(5)
  })

  it('all=true devolve a lista inteira sem paginação', () => {
    const search = new URLSearchParams({ all: 'true', limit: '5', offset: '10' })
    const result = paginateRows(rows, search)
    expect(result.data).toEqual(rows)
    expect(result.count).toBe(25)
    expect(result.offset).toBe(0)
    expect(result.limit).toBe(25)
  })

  it('sanitiza limite e deslocamento inválidos', () => {
    const search = new URLSearchParams({ limit: 'abc', offset: '-3' })
    const result = paginateRows(rows, search)
    expect(result.limit).toBe(10)
    expect(result.offset).toBe(0)
  })

  it('propaga extras do domínio no envelope', () => {
    const search = new URLSearchParams()
    const result = paginateRows(rows, search, {
      query_parameters: [{ key: 'status', allowed_values: ['a', 'b'] }],
    })
    expect(result.query_parameters).toEqual([{ key: 'status', allowed_values: ['a', 'b'] }])
  })

  it('EMPTY_LIST_ENVELOPE tem o formato esperado', () => {
    expect(EMPTY_LIST_ENVELOPE).toEqual({
      data: [],
      count: 0,
      offset: 0,
      limit: 0,
      query_parameters: [],
    })
  })
})

// ---------------------------------------------------------------------------
// paginate (recorte puro usado pelos builders)
// ---------------------------------------------------------------------------
describe('mock-response.lib — paginate', () => {
  const items = Array.from({ length: 25 }, (_, index) => index)

  it('devolve a página pedida e o total do recorte inteiro', () => {
    const { data, count } = paginate(items, 10, 10)

    expect(data).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
    expect(count).toBe(25)
  })

  it('devolve página vazia depois do fim, mantendo o total', () => {
    const { data, count } = paginate(items, 30, 10)

    expect(data).toEqual([])
    expect(count).toBe(25)
  })
})
