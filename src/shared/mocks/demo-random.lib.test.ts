import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { demoUuid, hashText, randomInt, seededRandom } from './demo-random.lib'

describe('hashText', () => {
  it('dá o mesmo número para o mesmo texto e muda com a base', () => {
    expect(hashText('aluno')).toBe(hashText('aluno'))
    expect(hashText('aluno')).not.toBe(hashText('aluna'))
    expect(hashText('aluno', 1)).not.toBe(hashText('aluno'))
  })
})

describe('seededRandom', () => {
  it('repete a sequência para a mesma semente', () => {
    const first = seededRandom('historico')
    const second = seededRandom('historico')
    const a = [first(), first(), first()]
    expect([second(), second(), second()]).toEqual(a)
  })

  it('fica sempre entre 0 e 1 e varia entre sementes', () => {
    const random = seededRandom('faixa')
    const values = Array.from({ length: 500 }, () => random())
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true)
    expect(seededRandom('a')()).not.toBe(seededRandom('b')())
  })
})

describe('randomInt', () => {
  it('cobre os dois extremos do intervalo', () => {
    const random = seededRandom('inteiros')
    const values = new Set(Array.from({ length: 400 }, () => randomInt(random, 2, 5)))
    expect([...values].sort()).toEqual([2, 3, 4, 5])
  })
})

describe('demoUuid', () => {
  it('é estável, único por nome e válido como UUID', () => {
    const id = demoUuid('simulado:angra:1')
    expect(demoUuid('simulado:angra:1')).toBe(id)
    expect(demoUuid('simulado:angra:2')).not.toBe(id)
    expect(z.uuid().safeParse(id).success).toBe(true)
  })
})
