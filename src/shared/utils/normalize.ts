/**
 * Normaliza um texto opcional: remove espacos nas bordas.
 * Retorna undefined se o texto ficar vazio apos o trim.
 *
 * @param value - Valor de texto opcional.
 * @returns Texto trimado ou undefined.
 */
export function normalizeText(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

/**
 * Normaliza o estado (UF): faz trim e converte para maiusculo.
 *
 * @param value - Valor do estado opcional.
 * @returns Estado em uppercase ou undefined.
 */
export function normalizeState(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed.toUpperCase() : undefined
}

/**
 * Reduz um texto à forma tolerante de comparação: sem acento, em caixa baixa e
 * com os espaços colapsados. "Lívia  Souza" e "livia souza" ficam iguais.
 *
 * @param value - Texto opcional.
 * @returns Texto reduzido; vazio quando ausente ou só com espaços.
 */
export function foldForComparison(value?: string | null) {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * O {@link foldForComparison} que também ignora separadores, igual ao
 * `foldNameIgnoringSeparators` do backend: tira as marcas combinantes que
 * sobram (sem partir a palavra), e cada sequência que não é letra nem número
 * vira um espaço. "colegio-e-curso_centro" e "Colégio e Curso Centro" ficam
 * iguais.
 *
 * @param value - Texto opcional.
 * @returns Texto reduzido; vazio quando ausente ou só com separadores.
 */
export function foldIgnoringSeparators(value?: string | null) {
  return foldForComparison(value)
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}
