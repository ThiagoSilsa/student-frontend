import { describe, expect, it } from 'vitest'

import { DEMO_PEOPLE } from './mock-accounts/demo-accounts'
import { mockEmail, mockPerson, normalizeSearch } from './mock-people.lib'

describe('mockPerson', () => {
  it('devolve nomes do catálogo demo, girando quando ele acaba', () => {
    expect(mockPerson(0).name).toBe(DEMO_PEOPLE[0])
    expect(mockPerson(DEMO_PEOPLE.length).name).toBe(DEMO_PEOPLE[0])
  })

  it('não repete endereço entre voltas', () => {
    // O desempate precisa sobreviver ao slug: com o número dentro do nome, os
    // dígitos virariam separador e as voltas 2 e 3 colidiriam.
    const total = DEMO_PEOPLE.length * 4
    const emails = Array.from({ length: total }, (_, index) => mockPerson(index).email)

    expect(new Set(emails).size).toBe(total)
  })

  it('usa um domínio que não existe, para não expor contato real', () => {
    expect(mockPerson(0).email).toMatch(/@exemplo\.com\.br$/)
  })

  it('tira o acento do endereço', () => {
    expect(mockEmail('Kléber Antunes')).toBe('kleber.antunes@exemplo.com.br')
  })
})

describe('normalizeSearch', () => {
  it('tira acento, caixa e borda em branco', () => {
    expect(normalizeSearch('  Rematrícula  ')).toBe('rematricula')
    expect(normalizeSearch('João da Silva')).toBe('joao da silva')
  })
})
