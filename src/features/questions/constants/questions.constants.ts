/** Quantas questões a tela busca de cada vez; ela mostra uma por vez (ADR 0002, adendo de Questões). */
export const QUESTION_CHUNK_SIZE = 20

/** As letras das alternativas, na ordem. */
export const ALTERNATIVE_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const

/** A ordem dos filtros no painel e nas fichas (regras de Questões, §3.1). */
export const QUESTION_FILTER_KEYS = [
  'disciplineId',
  'topicId',
  'subtopicId',
  'origin',
  'board',
  'year',
  'difficulty',
  'format',
  'status',
] as const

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

/** Marca o botão da alternativa, para o Enter responder nele (§4.6). */
export const ALTERNATIVE_DATA_ATTRIBUTE = 'data-question-alternative'
