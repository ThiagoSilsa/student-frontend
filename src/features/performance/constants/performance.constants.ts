/** As abas do Desempenho, na ordem da página (regras de Desempenho, §9). */
export const PERFORMANCE_TABS = [
  'subjects',
  'evolution',
  'missed',
  'mock-exams',
  'quizzes',
] as const

/** Os agrupamentos da evolução (§5.1), em `?groupBy=` (§9). */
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

/** Os períodos da aba por disciplina e assunto (§4.6), na ordem do seletor. */
export const SUBJECT_PERIODS = ['today', '7d', '15d', '30d', 'custom'] as const

/** O período padrão da aba (§4.6 e §4.12; D51), que fica fora do endereço. */
export const DEFAULT_SUBJECT_PERIOD = '7d'

/** Quantos dias cada atalho cobre, contando hoje (§4.6). */
export const SUBJECT_PERIOD_DAYS = { today: 1, '7d': 7, '15d': 15, '30d': 30 } as const

/**
 * A posição na turma (§4.9): o aluno precisa da régua de "Poucas respostas"
 * (`ACCURACY_BANDS.minAnswers`) na linha, e a conta, de ao menos este número
 * de colegas com a mesma régua.
 */
export const PERCENTILE_MIN_CLASSMATES = 5

/** As colunas que ordenam a tabela por disciplina e assunto (§4.11), em `?sort=`. */
export const SUBJECT_SORT_KEYS = [
  'name',
  'answered',
  'correct',
  'accuracy',
  'questions',
  'pending',
  'status',
  'class',
] as const

/** As direções da ordenação (§4.11), em `?dir=`. */
export const SORT_DIRECTIONS = ['asc', 'desc'] as const

/**
 * A situação e a turma não quebram linha quando a tabela tem espaço; abaixo
 * de 60rem de caixa (a 1280 px com a barra lateral aberta), quebram, para a
 * tabela caber sem rolar de lado (regras de Desempenho, §4.22).
 */
export const SUBJECTS_TABLE_WRAP_WHEN_NARROW = 'whitespace-nowrap @max-[60rem]:whitespace-normal'
