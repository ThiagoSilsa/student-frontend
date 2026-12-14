/*
  A posição da questão aberta no recorte (regras de Questões, §4.1 e §4.7) e
  o bloco de questões que a tela busca para mostrá-la (ADR 0002, adendo de
  Questões).
*/

/**
 * A posição dentro do recorte: de 1 ao total. Sem total, a posição pedida.
 *
 * @param position - A posição do endereço, a partir de 1.
 * @param total - Quantas questões o recorte tem, se já se sabe.
 * @returns A posição válida.
 */
export function clampPosition(position: number | undefined, total: number | undefined): number {
  const wanted = position && Number.isInteger(position) && position > 0 ? position : 1
  if (total === undefined) return wanted
  return Math.min(wanted, Math.max(1, total))
}

/**
 * O começo do bloco que contém a posição.
 *
 * @param position - A posição, a partir de 1.
 * @param chunkSize - O tamanho do bloco.
 * @returns O `offset` do bloco.
 */
export function chunkOffsetOf(position: number, chunkSize: number): number {
  return Math.floor((Math.max(1, position) - 1) / chunkSize) * chunkSize
}

/**
 * Onde a posição fica dentro do bloco dela.
 *
 * @param position - A posição, a partir de 1.
 * @param chunkSize - O tamanho do bloco.
 * @returns O índice no bloco.
 */
export function indexInChunk(position: number, chunkSize: number): number {
  return (Math.max(1, position) - 1) % chunkSize
}

/**
 * O bloco seguinte, para buscar antes de o aluno chegar nele: quando a posição
 * é a última do bloco dela e o recorte continua.
 *
 * @param position - A posição, a partir de 1.
 * @param chunkSize - O tamanho do bloco.
 * @param total - Quantas questões o recorte tem.
 * @returns O `offset` do bloco seguinte, ou `null`.
 */
export function nextChunkToPrefetch(
  position: number,
  chunkSize: number,
  total: number,
): number | null {
  const next = chunkOffsetOf(position, chunkSize) + chunkSize
  const isLastOfChunk = indexInChunk(position, chunkSize) === chunkSize - 1
  return isLastOfChunk && next < total ? next : null
}
