import { describe, expect, it } from 'vitest'

import { classPercentile } from './class-percentile.lib'

/** Uma linha com a taxa em décimos: `line(7)` é 7 de 10. */
const line = (correct: number, answered = 10) => ({ answered, correct })

describe('classPercentile (regras de Desempenho, §4.9)', () => {
  it('conta os colegas de taxa menor e metade dos de taxa igual', () => {
    const classmates = [line(3), line(5), line(7), line(7), line(9)]
    // 2 menores + 2 iguais ÷ 2 = 3 de 5.
    expect(classPercentile(line(7), classmates)).toEqual({ percentile: 60, classmates: 5 })
  })

  it('compara a taxa, e não os acertos', () => {
    const classmates = [line(10, 20), line(10, 20), line(10, 20), line(10, 20), line(10, 20)]
    // 6 de 10 (60%) contra 10 de 20 (50%): melhor que todos.
    expect(classPercentile(line(6), classmates).percentile).toBe(100)
    // 5 de 10 é igual a 10 de 20: metade.
    expect(classPercentile(line(5), classmates).percentile).toBe(50)
  })

  it('arredonda ao inteiro', () => {
    const classmates = [line(1), line(3), line(4), line(5), line(6), line(7)]
    // 1 menor de 6 = 16,7%.
    expect(classPercentile(line(2), classmates).percentile).toBe(17)
  })

  it('pior que todos é zero', () => {
    expect(classPercentile(line(0), [line(1), line(2), line(3), line(4), line(5)])).toEqual({
      percentile: 0,
      classmates: 5,
    })
  })

  it('sem 10 respostas do aluno, não compara', () => {
    const classmates = [line(3), line(5), line(7), line(7), line(9)]
    expect(classPercentile(line(9, 9), classmates)).toEqual({ percentile: null, classmates: 5 })
  })

  it('deixa de fora os colegas com menos de 10 respostas', () => {
    const classmates = [line(3), line(5), line(7), line(9), line(0, 9), line(1, 1)]
    expect(classPercentile(line(8), classmates)).toEqual({ percentile: null, classmates: 4 })
    // 3 menores (3, 5 e 7) de 5.
    expect(classPercentile(line(8), [...classmates, line(10)])).toEqual({
      percentile: 60,
      classmates: 5,
    })
  })

  it('sem colega, não compara', () => {
    expect(classPercentile(line(5), [])).toEqual({ percentile: null, classmates: 0 })
  })
})
