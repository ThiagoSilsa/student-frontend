/**
 * Função genérica para realizar parsing seguro usando um schema do Zod.
 * Recebe um objeto com o schema e os dados a serem validados.
 * Retorna os dados validados se o parsing for bem-sucedido, ou exibe um alerta e retorna um array vazio em caso de erro.
 */
function genericSafeArrayParsing({ schema, data}: any) {
  const parsed = schema.safeParse(data)
  if (parsed.success) return parsed.data

  if (!parsed.success) {
    window.alert(`Erro ao validar os objetos da página: ${parsed.error.message}`)
    return []
  }
}
export default genericSafeArrayParsing