/*
  A contagem de faceta dos filtros de Questões (regras de Questões, §3.14;
  decisão D48 do plano; ADR 0002, adendo de 2026-12-16): cada opção conta as
  questões que passam em todos os outros filtros, ignorando o filtro dela. É
  a especificação da conta de `GET /questions/filters` no `student-backend`:
  pura, sem saber o que é uma questão.
*/

/** Como uma faceta lê um item: se ele passa no filtro em uso e os valores dele. */
export type FacetReader<T> = {
  /** Se o item passa no filtro em uso; sem valor escolhido, sempre passa. */
  matches: (item: T) => boolean
  /** Os valores do item nesta faceta; repetidos contam uma vez. */
  valuesOf: (item: T) => readonly string[]
}

/** As contagens de cada faceta: valor → número de itens. */
export type FacetCounts<TKey extends string> = Record<TKey, Map<string, number>>

/**
 * Conta, para cada faceta, quantos itens têm cada valor entre os que passam
 * em todas as outras facetas (§3.14). Uma passada só: o item que falha em
 * duas facetas não conta em nenhuma; o que falha em uma conta só nela; o que
 * passa em todas conta em todas. Os valores do item numa faceta são um
 * conjunto: a questão em dois assuntos conta uma vez em cada (cursos e
 * recorte, §4.4).
 *
 * @param items - Os itens do recorte de partida (as questões do curso).
 * @param readers - Como cada faceta lê um item.
 * @returns As contagens de cada faceta; o valor sem item não aparece.
 */
export function countFacets<T, TKey extends string>(
  items: readonly T[],
  readers: Readonly<Record<TKey, FacetReader<T>>>,
): FacetCounts<TKey> {
  const keys = Object.keys(readers) as TKey[]
  const counts = Object.fromEntries(keys.map((key) => [key, new Map<string, number>()])) as Record<
    TKey,
    Map<string, number>
  >

  for (const item of items) {
    const failed = keys.filter((key) => !readers[key].matches(item))
    if (failed.length > 1) continue
    const countedIn = failed.length === 1 ? failed : keys
    for (const key of countedIn) {
      const map = counts[key]
      for (const value of new Set(readers[key].valuesOf(item))) {
        map.set(value, (map.get(value) ?? 0) + 1)
      }
    }
  }
  return counts
}
