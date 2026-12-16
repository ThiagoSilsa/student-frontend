/** Os tamanhos de página que o aluno escolhe (regras de Questões, §3.8). */
export const QUESTION_PAGE_SIZES = [5, 10, 20] as const

/** O tamanho de página padrão, fora do endereço (§3.8; D28). */
export const DEFAULT_QUESTION_PAGE_SIZE = 20

/**
 * A ordem dos filtros no painel e nas fichas (regras de Questões, §3.1), com o
 * nome no plural (§3.11). Mora em `shared` porque Cadernos grava o mesmo
 * formato.
 */
export { QUESTION_FILTER_KEYS } from '#/shared/lib/question-filter-lists.lib'

/** As opções da chave de escopo, na ordem da tela (regras de Questões, §2.4). */
export const QUESTION_SCOPES = ['course', 'all'] as const

/** As situações, na ordem do filtro (§3.3). */
export const QUESTION_STATUSES = ['unanswered', 'answered', 'correct', 'wrong'] as const

/** Os tipos de denúncia, na ordem do formulário (§9.1). */
export const QUESTION_REPORT_TYPES = [
  'wrong_answer',
  'multiple_or_no_correct',
  'statement_error',
  'outdated',
  'other',
] as const

/** As abas da questão (regras de Questões, §5 a §8). */
export const QUESTION_TABS = ['solution', 'comments', 'statistics', 'history'] as const

/** A raiz das chaves de consulta globais de uma questão (estatística, comentários, histórico). */
export const QUESTION_QUERY_ROOT = 'question' as const
