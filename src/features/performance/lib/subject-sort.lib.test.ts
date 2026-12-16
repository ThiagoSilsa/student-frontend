import { describe, expect, it } from 'vitest'

import { nextSubjectSort, sortDisciplines, sortSubjectLines } from './subject-sort.lib'
import type { PerformanceDiscipline, PerformanceTopic } from '../types/performance.types'

/** Uma linha: nome, respostas, acertos e o percentil. */
function line(
  name: string,
  answered: number,
  correct: number,
  percentile: number | null = null,
): PerformanceTopic {
  return {
    id: name,
    name,
    answered,
    correct,
    questions: answered,
    pendingErrors: answered - correct,
    percentile,
    classmates: 5,
    questionsScope: 'course',
    questionCount: 1,
    hasLearn: true,
  }
}

const names = (rows: readonly { name: string }[]) => rows.map((row) => row.name)

describe('sortSubjectLines (regras de Desempenho, §4.11)', () => {
  const rows = [line('Crase', 20, 10, 40), line('Atos', 10, 9, 80), line('Bens', 30, 21, null)]

  it('sem ordenação, mantém a ordem padrão', () => {
    expect(names(sortSubjectLines(rows, null))).toEqual(['Crase', 'Atos', 'Bens'])
  })

  it('ordena pelo nome, pelas respostas e pela taxa, nas duas direções', () => {
    expect(names(sortSubjectLines(rows, { key: 'name', direction: 'asc' }))).toEqual([
      'Atos',
      'Bens',
      'Crase',
    ])
    expect(names(sortSubjectLines(rows, { key: 'answered', direction: 'desc' }))).toEqual([
      'Bens',
      'Crase',
      'Atos',
    ])
    // 90%, 70% e 50%.
    expect(names(sortSubjectLines(rows, { key: 'accuracy', direction: 'desc' }))).toEqual([
      'Atos',
      'Bens',
      'Crase',
    ])
    expect(names(sortSubjectLines(rows, { key: 'pending', direction: 'asc' }))).toEqual([
      'Atos',
      'Bens',
      'Crase',
    ])
  })

  it('deixa o traço da turma no fim, nas duas direções', () => {
    expect(names(sortSubjectLines(rows, { key: 'class', direction: 'desc' }))).toEqual([
      'Atos',
      'Crase',
      'Bens',
    ])
    expect(names(sortSubjectLines(rows, { key: 'class', direction: 'asc' }))).toEqual([
      'Crase',
      'Atos',
      'Bens',
    ])
  })

  it('ordena a situação de Bom a Atenção, com "Poucas respostas" no fim', () => {
    const status = [
      line('Poucas', 9, 9),
      line('Atencao', 10, 4),
      line('Bom', 10, 8),
      line('Regular', 10, 6),
    ]
    expect(names(sortSubjectLines(status, { key: 'status', direction: 'desc' }))).toEqual([
      'Bom',
      'Regular',
      'Atencao',
      'Poucas',
    ])
    expect(names(sortSubjectLines(status, { key: 'status', direction: 'asc' }))).toEqual([
      'Atencao',
      'Regular',
      'Bom',
      'Poucas',
    ])
  })

  it('no empate, vale a ordem padrão', () => {
    const tied = [line('B', 10, 5), line('A', 10, 7), line('C', 10, 5)]
    expect(names(sortSubjectLines(tied, { key: 'answered', direction: 'desc' }))).toEqual([
      'B',
      'A',
      'C',
    ])
    expect(names(sortSubjectLines(tied, { key: 'correct', direction: 'asc' }))).toEqual([
      'B',
      'C',
      'A',
    ])
  })

  it('não muda a lista recebida', () => {
    const copy = [...rows]
    sortSubjectLines(rows, { key: 'name', direction: 'asc' })
    expect(rows).toEqual(copy)
  })
})

describe('sortDisciplines (§4.11)', () => {
  it('ordena as disciplinas e os assuntos de cada uma pelo mesmo critério', () => {
    const disciplines: PerformanceDiscipline[] = [
      {
        ...line('Português', 30, 15, 50),
        topics: [line('Crase', 10, 4, 20), line('Leitura', 20, 11, 70)],
      },
      { ...line('Penal', 10, 9, 90), topics: [line('Crimes', 10, 9, 90)] },
    ]
    const sorted = sortDisciplines(disciplines, { key: 'class', direction: 'desc' })
    expect(names(sorted)).toEqual(['Penal', 'Português'])
    expect(names(sorted[1].topics)).toEqual(['Leitura', 'Crase'])
    expect(names(sortDisciplines(disciplines, null)[0].topics)).toEqual(['Crase', 'Leitura'])
  })
})

describe('nextSubjectSort (§4.11)', () => {
  it('segue o ciclo: maior primeiro, menor primeiro, ordem padrão', () => {
    const first = nextSubjectSort(null, 'answered')
    expect(first).toEqual({ key: 'answered', direction: 'desc' })
    const second = nextSubjectSort(first, 'answered')
    expect(second).toEqual({ key: 'answered', direction: 'asc' })
    expect(nextSubjectSort(second, 'answered')).toBeNull()
  })

  it('outra coluna começa do maior para o menor', () => {
    expect(nextSubjectSort({ key: 'answered', direction: 'asc' }, 'class')).toEqual({
      key: 'class',
      direction: 'desc',
    })
  })
})
