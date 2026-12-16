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
  // Cursos do aluno (regras de cursos e recorte, §5).
  CURSO_NAO_ENCONTRADO: 'errors.course-not-found',
  // Simulados e ranking sem curso (regras de cursos e recorte, §3.4; D57).
  CURSO_OBRIGATORIO: 'errors.course-required',
  CURSO_FORA_DOS_CURSOS_DO_ALUNO: 'errors.course-not-enrolled',
  // Questões (regras de Questões, §4.5, §6 e §9).
  QUESTAO_NAO_ENCONTRADA: 'errors.question-not-found',
  ALTERNATIVA_INEXISTENTE: 'errors.choice-not-found',
  COMENTARIO_NAO_ENCONTRADO: 'errors.comment-not-found',
  COMENTARIO_PROPRIO: 'errors.own-comment',
  COMENTARIO_JA_DENUNCIADO: 'errors.comment-already-reported',
  DENUNCIA_JA_ABERTA: 'errors.report-already-open',
  // Cadernos (regras de Cadernos, §2.4, §3 e §4).
  CADERNO_NAO_ENCONTRADO: 'errors.notebook-not-found',
  CADERNO_SOMENTE_LEITURA: 'errors.notebook-read-only',
  CADERNO_CHEIO: 'errors.notebook-full',
  CADERNO_SEM_QUESTOES: 'errors.notebook-no-questions',
  QUESTAO_JA_NO_CADERNO: 'errors.question-already-in-notebook',
  QUESTAO_FORA_DO_CADERNO: 'errors.question-not-in-notebook',
  // Simulados (regras de Simulados, §3.2, §4 e §5).
  SIMULADO_NAO_ENCONTRADO: 'errors.mock-exam-not-found',
  TENTATIVA_NAO_ENCONTRADA: 'errors.attempt-not-found',
  TENTATIVA_ENTREGUE: 'errors.attempt-delivered',
  QUESTAO_FORA_DO_SIMULADO: 'errors.question-not-in-mock-exam',
  // Minha conta (regras de conta e privacidade, §6.5).
  ASSINATURA_JA_CANCELADA: 'errors.subscription-already-canceled',
  ASSINATURA_ATIVA: 'errors.subscription-active',
}
