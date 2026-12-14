// Types
import type { QuestionCorrection } from '../types/questions.types'

/*
  O que o aluno faz numa questão durante a visita (regras de Questões, §4.3 a
  §4.5): marcar, cortar e responder. Fica só na tela: o corte não é guardado,
  e a resposta vai para o servidor, que devolve a correção.
*/

/** A resposta desta visita, com a correção que o servidor devolveu. */
export type SolvedAnswer = {
  choiceIndex: number
  correct: boolean
  correction: QuestionCorrection
}

/** O estado de uma questão na visita. */
export type QuestionSolveState = {
  /** A alternativa marcada, antes de responder. */
  selected: number | null
  /** As alternativas cortadas. */
  cut: readonly number[]
  /** A resposta desta visita, depois de responder. */
  answered: SolvedAnswer | null
}

/** Como uma alternativa aparece. */
export type AlternativeAppearance = 'idle' | 'selected' | 'cut' | 'correct' | 'wrong'

/** A questão ainda intocada. */
export const INITIAL_SOLVE_STATE: QuestionSolveState = { selected: null, cut: [], answered: null }

/** Se o índice é de uma alternativa que existe. */
function exists(index: number, count: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < count
}

/**
 * Marca a alternativa, ou desmarca se já estava marcada (§4.3). Não muda nada
 * depois de responder, nem numa alternativa cortada.
 *
 * @param state - O estado da questão.
 * @param index - A alternativa.
 * @param count - Quantas alternativas a questão tem.
 * @returns O estado novo.
 */
export function selectAlternative(
  state: QuestionSolveState,
  index: number,
  count: number,
): QuestionSolveState {
  if (state.answered || !exists(index, count) || state.cut.includes(index)) return state
  return { ...state, selected: state.selected === index ? null : index }
}

/**
 * Corta a alternativa, ou desfaz o corte (§4.4). Cortar a marcada a desmarca.
 * Depois de responder, não se corta mais.
 *
 * @param state - O estado da questão.
 * @param index - A alternativa.
 * @param count - Quantas alternativas a questão tem.
 * @returns O estado novo.
 */
export function cutAlternative(
  state: QuestionSolveState,
  index: number,
  count: number,
): QuestionSolveState {
  if (state.answered || !exists(index, count)) return state
  if (state.cut.includes(index)) {
    return { ...state, cut: state.cut.filter((item) => item !== index) }
  }
  return {
    ...state,
    cut: [...state.cut, index].sort((a, b) => a - b),
    selected: state.selected === index ? null : state.selected,
  }
}

/**
 * Se dá para responder: há uma alternativa marcada e a questão não foi
 * respondida nesta visita (§4.5).
 *
 * @param state - O estado da questão.
 * @returns Se o "Responder" fica ativo.
 */
export function canAnswer(state: QuestionSolveState): boolean {
  return state.answered === null && state.selected !== null
}

/**
 * Guarda a resposta corrigida (§4.5).
 *
 * @param state - O estado da questão.
 * @param answered - A resposta e a correção.
 * @returns O estado novo, sem marcação nem corte pendentes.
 */
export function markAnswered(
  state: QuestionSolveState,
  answered: SolvedAnswer,
): QuestionSolveState {
  return { ...state, selected: null, answered }
}

/**
 * Como a alternativa aparece (§4.3 a §4.5): depois de responder, a certa
 * fica verde e a escolhida errada, vermelha; antes, a marcada e a cortada.
 *
 * @param state - O estado da questão.
 * @param index - A alternativa.
 * @returns A aparência.
 */
export function alternativeAppearance(
  state: QuestionSolveState,
  index: number,
): AlternativeAppearance {
  if (state.answered) {
    if (index === state.answered.correction.correctIndex) return 'correct'
    if (index === state.answered.choiceIndex) return 'wrong'
    return state.cut.includes(index) ? 'cut' : 'idle'
  }
  if (state.cut.includes(index)) return 'cut'
  return state.selected === index ? 'selected' : 'idle'
}
