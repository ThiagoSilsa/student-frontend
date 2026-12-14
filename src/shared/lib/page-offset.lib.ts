/**
 * O `offset` da última página que existe.
 *
 * A lista pode ter encolhido desde que a página foi aberta: o item excluído era
 * o único dela, outra pessoa mudou os dados nesse meio-tempo, ou quem estava
 * na página deixou de bater com o filtro.
 *
 * @param total Quantos itens a lista tem com os filtros atuais.
 * @param limit Quantos itens cabem numa página.
 * @returns O `offset` da última página, ou `0` quando a lista está vazia.
 */
export function lastPageOffset(total: number, limit: number): number {
  if (limit <= 0 || total <= 0) {
    return 0
  }

  return (Math.ceil(total / limit) - 1) * limit
}

/**
 * O `offset` de uma página de verdade: não negativo e múltiplo do `limit`,
 * arredondado para baixo.
 *
 * Um endereço editado à mão pode trazer `offset=15` com `limit=10`, ou um
 * `limit` que volta ao padrão da tela e deixa o `offset` fora do passo. A
 * tabela dizia "página 2" (calcula a página arredondando para baixo) e a API
 * devolvia da 16ª à 25ª linha.
 *
 * @param offset O valor lido da URL, se houver
 * @param limit O tamanho de página já corrigido
 * @returns O começo da página que contém o `offset`, ou `0`
 */
export function alignPageOffset(offset: number | undefined, limit: number): number {
  if (offset === undefined || !Number.isFinite(offset) || offset <= 0 || limit <= 0) {
    return 0
  }

  return Math.floor(offset / limit) * limit
}
