/**
 * Qual seção abrir, dado o que a URL pediu e o que a pessoa pode ver.
 *
 * A seção do endereço é uma **preferência**, e não uma ordem: metade das telas
 * com abas as recorta por permissão, e um link compartilhado entre cargos
 * diferentes é caminho normal. Respeitar a URL até a tela ficar vazia seria
 * pior do que cair na primeira aba disponível.
 *
 * Não corrige o endereço quando cai: reescrevê-lo exigiria navegar durante a
 * montagem, e o ganho — a barra concordar com a tela num caso que só acontece
 * em link de terceiro — não paga o efeito que pode se realimentar.
 *
 * A lista fixa (uma tupla `as const`) sempre devolve seção; a lista montada em
 * tempo de execução, que pode ficar vazia quando o cargo não vê aba nenhuma,
 * devolve `undefined` — e quem chama decide o que mostrar no lugar.
 *
 * @param available Seções que a pessoa pode ver, na ordem em que aparecem.
 * @param requested Seção pedida pelo endereço, se houver.
 * @returns A seção a abrir, ou `undefined` quando não há nenhuma disponível.
 */
export function resolveSectionTab<T extends string>(
  available: readonly [T, ...T[]],
  requested: string | undefined,
): T
export function resolveSectionTab<T extends string>(
  available: readonly T[],
  requested: string | undefined,
): T | undefined
export function resolveSectionTab<T extends string>(
  available: readonly T[],
  requested: string | undefined,
): T | undefined {
  const wanted = available.find((section) => section === requested)

  return wanted ?? available[0]
}
