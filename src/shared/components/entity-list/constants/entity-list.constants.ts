/**
 * Tamanhos de página que o seletor da `EntityList` oferece.
 *
 * Múltiplos de 12: é o menor número que divide por 1, 2, 3, 4 e 6, que são as
 * contagens de coluna dos grids que a EntityList desenha. Com 10 numa grade de
 * três colunas, a última linha vinha com um card só, e o desenho da página
 * mudava de uma para outra sem que nada tivesse mudado de fato.
 *
 * O maior fica em 48, e não em 60, porque as listagens do backend cortam o
 * `limit` em 50 sem avisar. Pedindo 60, a página chegava com 50 (a última
 * linha da grade de três colunas com um buraco), e o "próxima" pulava para o
 * 61º, de modo que do 51º ao 60º ninguém via.
 *
 * A `TablePagination` da GenericTable segue em 10/20/30/50: linha de tabela não
 * tem sobra, e alinhar as duas escalas só tiraria opções de quem lista em tabela.
 */
export const ENTITY_LIST_LIMIT_OPTIONS = [12, 24, 36, 48] as const
