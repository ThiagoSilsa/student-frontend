/**
 * O que a resolução de Questões e a prova de Simulados têm em comum
 * (regras de Questões, §4 e §5; regras de Simulados, §4 e §7), e o Quiz
 * (regras de Quiz, §5.6 e §5.7): a lista de alternativas, o "Responder", o
 * corpo da correção e os atalhos de teclado.
 */
export { AlternativeList } from './components/alternative-list'
export { AnswerSubmitBar } from './components/answer-submit-bar'
export { QuestionCorrection } from './components/question-correction'
export { useQuestionShortcuts } from './hooks/use-question-shortcuts'
export type { ShortcutReader } from './hooks/use-question-shortcuts'
export { readQuestionShortcut, shouldIgnoreShortcut } from './lib/question-shortcuts.lib'
export type { QuestionShortcut, ShortcutKey, ShortcutTarget } from './lib/question-shortcuts.lib'
export {
  ALTERNATIVE_DATA_ATTRIBUTE,
  ALTERNATIVE_LETTERS,
} from './constants/question-view.constants'
export type {
  AlternativeAppearance,
  AlternativeListProps,
  AnswerSubmitBarProps,
  QuestionCorrectionProps,
} from './types/question-view.types'
