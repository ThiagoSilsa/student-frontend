// Lib
import { resolveNextSortDirection } from '#/shared/components/sortable-header'
import { accuracyStatus } from './performance.lib'

// Types
import type {
  PerformanceDiscipline,
  PerformanceTopic,
  SubjectSort,
  SubjectSortKey,
} from '../types/performance.types'

/*
  A ordenação da tabela por disciplina e assunto (regras de Desempenho,
  §4.11): pela coluna clicada, com as disciplinas ordenadas entre si e os
  assuntos dentro de cada uma, o traço e "Poucas respostas" sempre no fim, e
  a ordem padrão (a da classificação) no empate.
*/

/** O que uma linha precisa para ordenar. */
type SortableLine = Pick<
  PerformanceTopic,
  'name' | 'answered' | 'correct' | 'questions' | 'pendingErrors' | 'percentile'
>

/** A situação em número, de Atenção (1) a Bom (3); "Poucas respostas" não tem (§4.3). */
const STATUS_RANK = { attention: 1, fair: 2, good: 3 } as const

/**
 * Compara duas linhas pela coluna, do menor para o maior. As linhas sem valor
 * (o traço, "Poucas respostas") não chegam aqui: quem chama as põe no fim.
 *
 * @param a - Uma linha.
 * @param b - Outra linha.
 * @param key - A coluna.
 * @returns Negativo, zero ou positivo.
 */
function compareBy(a: SortableLine, b: SortableLine, key: SubjectSortKey): number {
  switch (key) {
    case 'name':
      return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
    case 'answered':
      return a.answered - b.answered
    case 'correct':
      return a.correct - b.correct
    case 'accuracy':
      // Sem dividir: a/b < c/d ⇔ a·d < c·b (as linhas da tabela têm resposta).
      return a.correct * b.answered - b.correct * a.answered
    case 'questions':
      return a.questions - b.questions
    case 'pending':
      return a.pendingErrors - b.pendingErrors
    case 'status':
      return rankOf(a) - rankOf(b)
    case 'class':
      return (a.percentile ?? 0) - (b.percentile ?? 0)
  }
}

/** A situação em número; zero em "Poucas respostas". */
function rankOf(line: SortableLine): number {
  const status = accuracyStatus(line)
  return status === 'few' ? 0 : STATUS_RANK[status]
}

/**
 * Se a linha não tem valor na coluna (§4.11): o traço da turma e "Poucas
 * respostas" na situação.
 *
 * @param line - A linha.
 * @param key - A coluna.
 * @returns Se fica no fim nas duas direções.
 */
function lacksValue(line: SortableLine, key: SubjectSortKey): boolean {
  if (key === 'class') return line.percentile === null
  if (key === 'status') return rankOf(line) === 0
  return false
}

/**
 * Ordena linhas pela coluna (§4.11). As sem valor vão para o fim nas duas
 * direções; no empate, vale a ordem recebida (a padrão). Sem ordenação, a
 * lista volta como veio.
 *
 * @param rows - As linhas, na ordem padrão.
 * @param sort - A coluna e a direção, ou nulo.
 * @returns Uma lista nova, ordenada.
 */
export function sortSubjectLines<T extends SortableLine>(
  rows: readonly T[],
  sort: SubjectSort,
): T[] {
  if (!sort) return [...rows]
  const sign = sort.direction === 'asc' ? 1 : -1
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const aEmpty = lacksValue(a.row, sort.key)
      const bEmpty = lacksValue(b.row, sort.key)
      if (aEmpty !== bEmpty) return aEmpty ? 1 : -1
      const difference = aEmpty ? 0 : sign * compareBy(a.row, b.row, sort.key)
      return difference || a.index - b.index
    })
    .map(({ row }) => row)
}

/**
 * Ordena as disciplinas e, dentro de cada uma, os assuntos, pelo mesmo
 * critério (§4.11).
 *
 * @param disciplines - As disciplinas, na ordem padrão.
 * @param sort - A coluna e a direção, ou nulo.
 * @returns As disciplinas ordenadas, cada uma com os assuntos ordenados.
 */
export function sortDisciplines(
  disciplines: readonly PerformanceDiscipline[],
  sort: SubjectSort,
): PerformanceDiscipline[] {
  if (!sort) return [...disciplines]
  return sortSubjectLines(disciplines, sort).map((discipline) => ({
    ...discipline,
    topics: sortSubjectLines(discipline.topics, sort),
  }))
}

/**
 * A ordenação depois do clique numa coluna (§4.11), no ciclo das tabelas do
 * produto: outra coluna começa do maior para o menor; a mesma passa a do
 * menor para o maior e, no terceiro clique, volta à ordem padrão.
 *
 * @param current - A ordenação em uso.
 * @param key - A coluna clicada.
 * @returns A ordenação nova, ou nula na ordem padrão.
 */
export function nextSubjectSort(current: SubjectSort, key: SubjectSortKey): SubjectSort {
  const direction = resolveNextSortDirection(current?.key === key ? current.direction : null)
  return direction ? { key, direction } : null
}
