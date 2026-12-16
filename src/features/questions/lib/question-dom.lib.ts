/*
  O id do cartão de uma questão na página (regras de Questões, §4.11): a tela
  rola até ele e lhe dá o foco quando o Enter passa à questão seguinte.
*/

/**
 * O id do elemento do cartão da questão.
 *
 * @param questionId - A questão.
 * @returns O id, sem caracteres fora de `[A-Za-z0-9_-]`.
 */
export function questionCardDomId(questionId: string): string {
  return `question-card-${questionId.replace(/[^A-Za-z0-9_-]/g, '')}`
}
