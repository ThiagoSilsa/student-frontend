// Components
import { AlternativeList } from '#/shared/components/question-view'

// Lib
import { alternativeAppearance } from '../lib/question-solver.lib'

// Types
import type { QuestionAlternativesProps } from '../types/questions-components.types'

/**
 * As alternativas da questão (regras de Questões, §4.3 a §4.5): clicar marca
 * e desmarca; a tesoura corta e desfaz o corte; depois de responder, a certa
 * fica verde e a escolhida errada, vermelha, e nada mais muda.
 */
export function QuestionAlternatives({
  question,
  state,
  disabled,
  onSelect,
  onCut,
}: QuestionAlternativesProps) {
  return (
    <AlternativeList
      alternatives={question.alternatives}
      appearanceOf={(index) => alternativeAppearance(state, index)}
      cut={state.cut}
      locked={disabled || state.answered !== null}
      onSelect={onSelect}
      onCut={onCut}
    />
  )
}
