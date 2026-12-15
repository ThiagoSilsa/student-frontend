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

/** Props de um quiz na lista. */
export type QuizCardProps = { quiz: QuizListItem }

/** Props da apresentação do quiz. */
export type QuizOverviewProps = {
  detail: QuizDetail
  onStart: (mode: RunMode) => void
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
  /** Marca a resposta na posição (§5.6). */
  onSelect: (index: number) => void
  /** Corta a resposta na posição (§5.6). */
  onCut: (index: number) => void
  /** O "Responder" (§5.6). */
  onConfirm: () => void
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
