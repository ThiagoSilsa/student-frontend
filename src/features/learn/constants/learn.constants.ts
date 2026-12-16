/** O mínimo de letras da busca (regras de Aprendizado, §7.1). */
export const LEARN_SEARCH_MIN_LENGTH = 2

/** A espera, em ms, entre a digitação e a busca. */
export const LEARN_SEARCH_DEBOUNCE_MS = 300

/** As cores dos ramos do mapa, em ciclo (regras de Aprendizado, §6.1). */
export const MIND_MAP_BRANCH_COLORS = [
  'border-t-violet-500',
  'border-t-sky-500',
  'border-t-emerald-500',
  'border-t-amber-500',
] as const

/** O id do elemento de um resumo na página, para rolar até ele (§6.3). */
export const summaryElementId = (summaryId: string) => `learn-summary-${summaryId}`
