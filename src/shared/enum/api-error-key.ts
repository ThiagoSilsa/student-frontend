/**
 * O código de erro da API para a chave de tradução em `common.errors`.
 *
 * O `code` sai da mensagem do backend em CONSTANT_CASE. Cada feature acrescenta
 * aqui os códigos das recusas dela quando a regra de negócio pedir texto
 * próprio; o que não estiver no mapa cai em `errors.generic`.
 */
export const apiErrorKeyMap: Record<string, string> = {
  CREDENCIAIS_INVALIDAS: 'errors.invalidCredentials',
  VALIDATION_ERROR: 'errors.validation',
  UNEXPECTED_ERROR: 'errors.unexpected',
  PERMISSOES_INSUFICIENTES: 'errors.insufficientPermissions',
  // Rota só de um papel pedida por outro: a recusa do guard de papel.
  PERFIL_SEM_PERMISSAO_PARA_ACESSAR_ESTE_RECURSO: 'errors.insufficientPermissions',
}
