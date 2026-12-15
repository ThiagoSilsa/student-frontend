// Types
import type { SummaryRef } from '#/shared/types/summary-content.types'

/** Como uma alternativa aparece (regras de Questões, §4.3 a §4.5; regras de Simulados, §4.2 e §7.2). */
export type AlternativeAppearance = 'idle' | 'selected' | 'cut' | 'correct' | 'wrong'

/** Props da lista de alternativas. */
export type AlternativeListProps = {
  alternatives: readonly string[]
  /** Como cada alternativa aparece. */
  appearanceOf: (index: number) => AlternativeAppearance
  /** As alternativas cortadas. */
  cut: readonly number[]
  /** Nada muda: enviando, respondida ou só para ler. */
  locked: boolean
  onSelect: (index: number) => void
  onCut: (index: number) => void
}

/** Props do bloco da correção. */
export type QuestionCorrectionProps = {
  article: string
  excerpts: readonly string[]
  comment: string
  /**
   * Os resumos da questão, para o "Revisar o assunto no resumo" (regras de
   * Questões, §5.4). Sem resumo, sem botão.
   */
  summaries?: readonly SummaryRef[]
}
