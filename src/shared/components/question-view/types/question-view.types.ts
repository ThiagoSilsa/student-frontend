// Types
import type { SummaryRef } from '#/shared/types/summary-content.types'

/** Como uma alternativa aparece (regras de Questões, §4.3 a §4.5; regras de Simulados, §4.2 e §7.2). */
export type AlternativeAppearance = 'idle' | 'selected' | 'cut' | 'correct' | 'wrong'

/** Props da lista de alternativas. */
export type AlternativeListProps = {
  alternatives: readonly string[]
  /** Como cada alternativa aparece. */
  appearanceOf: (index: number) => AlternativeAppearance
  /**
   * A tecla de cada alternativa, na bolinha e nos rótulos; sem ela, `A` a `E`
   * (no quiz de classificar, a letra de cada lista; regras de Quiz, §5.6).
   */
  letters?: readonly string[]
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

/** Props do "Responder" (regras de Questões, §4.5; regras de Quiz, §5.6). */
export type AnswerSubmitBarProps = {
  /** Se há uma alternativa marcada e nada respondido. */
  canSubmit: boolean
  /** Se a resposta está a caminho. */
  isSending: boolean
  /** Se nada está marcado: o aviso para marcar uma aparece ao lado. */
  needsChoice: boolean
  onSubmit: () => void
}
