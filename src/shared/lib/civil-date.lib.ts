/**
 * Datas civis — as que o sistema grava como `AAAA-MM-DD`, sem hora nem fuso.
 *
 * Existe por causa de uma armadilha só: `new Date('2026-01-01')` é lido como
 * meia-noite em **UTC**, e em qualquer fuso negativo a data exibida recua um
 * dia. Um período que começa em 1º de janeiro aparece começando em 31 de
 * dezembro, e o defeito só se manifesta para quem está a oeste de Greenwich —
 * que é toda a operação.
 */

/** Data civil no formato `AAAA-MM-DD`, sem nada depois. */
const CIVIL_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Formata uma data como `AAAA-MM-DD` usando as partes **locais**.
 *
 * `toISOString()` converteria para UTC antes de cortar, e quem está em São Paulo
 * escolhendo "hoje" às 22h mandaria amanhã para a API — encurtando o recorte num
 * dia.
 *
 * @param date - Data a formatar.
 * @returns Data civil no formato ISO curto.
 */
export function toCivilDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/**
 * Interpreta `AAAA-MM-DD` como data **local**, à meia-noite.
 *
 * `new Date('2026-03-01')` é lido como meia-noite em **UTC** pelo padrão da
 * linguagem, e num fuso negativo volta como 28 de fevereiro — o calendário
 * marcaria o dia errado.
 *
 * @param value - Data civil.
 * @returns Data local à meia-noite.
 */
export function fromCivilDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/**
 * Se o texto é uma data civil que existe no calendário.
 *
 * Confere o formato **e** a existência: `2026-02-31` casa com o formato e não
 * existe, e deixá-lo passar faria a conta virar 3 de março em silêncio — o
 * recorte sairia errado sem ninguém ter pedido uma data impossível. A volta pelo
 * calendário é a conferência (`fromCivilDate` → `toCivilDate`), a mesma que o
 * backend faz.
 *
 * @param value - Texto a conferir.
 * @returns `true` quando é uma data civil real.
 */
export function isCivilDate(value: string): boolean {
  /*
    O `trim` é o mesmo do backend: lá a data é aparada antes de virar conta, e
    as duas pontas precisam aceitar **exatamente** o mesmo conjunto — senão o
    link que a tela aceita responde 400 na API, ou o contrário.
  */
  const trimmed = value.trim()

  if (!CIVIL_DATE.test(trimmed)) return false

  return toCivilDate(fromCivilDate(trimmed)) === trimmed
}

/**
 * Formata uma data civil no fuso local de quem lê.
 *
 * Valor que não é uma data civil — um instante ISO completo, por exemplo —
 * passa direto por `new Date`, que é o certo para ele: instante tem fuso, e
 * convertê-lo é justamente o que se quer.
 *
 * @param value - Data `AAAA-MM-DD`, ou qualquer entrada aceita por `Date`.
 * @param locale - Código do locale (ex.: 'pt-BR', 'en-US').
 * @param options - Opções de `toLocaleDateString`.
 * @returns A data formatada, ou o próprio valor quando ele não é uma data.
 */
export function formatCivilDate(
  value: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const date = toLocalDate(value)

  // "Invalid Date" na tela é pior do que o campo vazio que originou a conta.
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString(locale, options)
}

/**
 * Converte uma data civil em `Date` no fuso local.
 *
 * @param value - Data `AAAA-MM-DD`, ou qualquer entrada aceita por `Date`.
 * @returns O `Date` correspondente.
 */
function toLocalDate(value: string): Date {
  if (!CIVIL_DATE.test(value)) return new Date(value)

  return fromCivilDate(value)
}
