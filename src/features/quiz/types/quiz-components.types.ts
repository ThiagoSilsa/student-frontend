// Types
import type { QuizDisciplineOption } from '../lib/quiz-list.lib'
import type { QuizRun, RunMode, RunRecord } from '../lib/quiz-run.lib'
import type {
  ChoiceQuizDetail,
  ClassifyQuizDetail,
  QuizCorrection,
  QuizDetail,
  QuizListItem,
} from './quiz.types'

/** A aparência de uma resposta na rodada (regras de Quiz, §5.2). */
export type QuizOptionAppearance = 'idle' | 'correct' | 'wrong' | 'muted'

/** Props de um quiz na lista. */
export type QuizCardProps = { quiz: QuizListItem }

/** Props da apresentação do quiz. */
export type QuizOverviewProps = {
  detail: QuizDetail
  onStart: (mode: RunMode) => void
}

/** Props dos botões de resposta. */
export type QuizOptionsProps = {
  /** O rótulo de cada botão e a tecla que o acompanha. */
  options: { value: string; label: string; key: string }[]
  layout: 'row' | 'column'
  appearanceOf: (value: string) => QuizOptionAppearance
  disabled: boolean
  onChoose: (value: string) => void
}

/** Props da correção de um item. */
export type QuizCorrectionViewProps = {
  detail: QuizDetail
  correction: QuizCorrection
}

/** Props da rodada. */
export type QuizRunViewProps = {
  detail: QuizDetail
  run: QuizRun
  isSending: boolean
  onRespond: (value: string) => void
  onNext: () => void
  onEnd: () => void
}

/** Props do resultado. */
export type QuizResultProps = {
  detail: QuizDetail
  records: RunRecord[]
  onRedo: (itemIds: string[]) => void
  onBack: () => void
}

/** Props de "Onde você confundiu". */
export type QuizConfusionTableProps = { detail: ClassifyQuizDetail; records: RunRecord[] }

/** Props do acerto por grupo. */
export type QuizGroupScoresProps = { detail: ChoiceQuizDetail; records: RunRecord[] }

/** Props do seletor de disciplina da lista (regras de Quiz, §2.4). */
export type QuizDisciplineFilterProps = {
  options: QuizDisciplineOption[]
  /** O id da disciplina escolhida, ou o de "Todos". */
  selected: string
  onChange: (id: string) => void
}
