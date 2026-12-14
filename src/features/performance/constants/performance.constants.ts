/** As abas do Desempenho, na ordem da página (regras de Desempenho, §9). */
export const PERFORMANCE_TABS = [
  'subjects',
  'evolution',
  'missed',
  'mock-exams',
  'quizzes',
] as const

/** Os agrupamentos da evolução (§5.1). */
export const EVOLUTION_PERIODS = ['day', 'week'] as const

/** Quantos dias e semanas a evolução mostra (§5.1). */
export const EVOLUTION_DAYS = 28
export const EVOLUTION_WEEKS = 12

/** Quantas questões "mais erradas" (§6.1). */
export const MOST_MISSED_LIMIT = 10

/** Quantas tentativas "Ver suas respostas" mostra (§6.3). */
export const MOST_MISSED_HISTORY_LIMIT = 10

/** Quantos caracteres do enunciado (§6.2). */
export const STATEMENT_PREVIEW_LENGTH = 140

/** As faixas da situação (§4.3): abaixo de `minAnswers`, "Poucas respostas". */
export const ACCURACY_BANDS = { minAnswers: 10, good: 0.7, fair: 0.5 } as const
