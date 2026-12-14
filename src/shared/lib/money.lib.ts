/** Casas decimais de um valor em reais (centavos). */
export const MONEY_DECIMALS = 2

/** A escala dos centavos (100 para 2 casas). */
const CENTS_SCALE = 10 ** MONEY_DECIMALS

/** Tolerância da conta de ponto flutuante ao conferir os centavos. */
const CENTS_EPSILON = 1e-6

/** Inteiro, ou decimal com ponto e até 2 casas: "1500", "1500.5". */
const DOT_DECIMAL = /^\d+(\.\d{1,2})?$/

/** Inteiro com ponto de milhar: "1.500", "12.345.678". */
const DOT_THOUSANDS = /^\d{1,3}(\.\d{3})+$/

/** Decimal com vírgula e até 2 casas, com ou sem ponto de milhar: "1500,5", "1.500,50". */
const COMMA_DECIMAL = /^(\d+|\d{1,3}(\.\d{3})+),\d{1,2}$/

/**
 * Arredonda um valor em reais nos centavos. A conta de ponto flutuante (0,1 +
 * 0,2 = 0,30000000000000004) não passa para a API.
 *
 * @param value - O valor.
 * @returns O valor com no máximo 2 casas.
 */
export function roundToCents(value: number): number {
  return Math.round(value * CENTS_SCALE) / CENTS_SCALE
}

/**
 * Diz se o número tem no máximo 2 casas decimais (tolerando o erro do ponto
 * flutuante: 0,1 + 0,2 vale).
 *
 * @param value - O valor.
 * @returns `true` quando cabe nos centavos.
 */
export function hasAtMostCents(value: number): boolean {
  return (
    Number.isFinite(value) &&
    Math.abs(Math.round(value * CENTS_SCALE) - value * CENTS_SCALE) < CENTS_EPSILON
  )
}

/**
 * Lê um valor em reais digitado. Aceita "R$" e espaços nas bordas; vírgula é a
 * casa decimal, com ponto de milhar ("1.500,50"); sem vírgula, "1.500" (só
 * grupos de 3 depois do ponto) é milhar, e "1500.5" é decimal. No máximo 2
 * casas; negativo e texto que não é valor são recusados.
 *
 * @param text - O texto digitado.
 * @returns O número, `null` quando vazio, ou `NaN` quando não é valor.
 */
export function parseMoneyText(text: string): number | null {
  const trimmed = text.replace(/R\$/i, '').trim()
  if (trimmed === '') return null
  if (COMMA_DECIMAL.test(trimmed)) return Number(trimmed.replace(/\./g, '').replace(',', '.'))
  if (DOT_THOUSANDS.test(trimmed)) return Number(trimmed.replace(/\./g, ''))
  if (DOT_DECIMAL.test(trimmed)) return Number(trimmed)
  return Number.NaN
}
