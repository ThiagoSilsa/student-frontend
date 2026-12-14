import { describe, expect, it } from 'vitest'

import { MockContractError, guardMockContract, readMockBody } from './mock-contract.lib'

describe('mock-contract.lib', () => {
  it('responde a recusa do contrato com o status e a mensagem da API', async () => {
    const response = guardMockContract(() => {
      throw new MockContractError('fora do contrato', 409)
    })

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ message: 'fora do contrato' })
  })

  it('deixa subir o erro que não é do contrato', () => {
    expect(() =>
      guardMockContract(() => {
        throw new Error('bug')
      }),
    ).toThrow('bug')
  })

  it('lê o corpo como objeto ou texto JSON, e o resto vira objeto vazio', () => {
    expect(readMockBody({ a: 1 })).toEqual({ a: 1 })
    expect(readMockBody('{"a":1}')).toEqual({ a: 1 })
    expect(readMockBody('não é json')).toEqual({})
    expect(readMockBody('3')).toEqual({})
    expect(readMockBody(null)).toEqual({})
  })
})
