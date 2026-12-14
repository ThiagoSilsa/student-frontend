// React
import type { ReactNode } from 'react'

// Types
import type { QuestionSession } from '../hooks/use-question-session'
import type { QuestionSolveState } from '../lib/question-solver.lib'
import type { NotebookDetail } from '#/shared/types/notebook.types'
import type {
  MyQuestionReport,
  QuestionFilterKey,
  QuestionFilterOptions,
  QuestionFilters,
  QuestionListScope,
  QuestionToSolve,
} from './questions.types'

/** Props da barra de filtros de Questões. */
export type QuestionsFilterBarProps = {
  filters: QuestionFilters
  /** As opções do curso, quando chegarem. */
  options: QuestionFilterOptions | undefined
  /** Quantas questões o recorte traz, quando a lista responder. */
  total: number | undefined
  onChange: (key: QuestionFilterKey, value: string | undefined) => void
  onClear: () => void
  /** A ação ao lado do painel: o "Criar caderno" (regras de Questões, §3.7). */
  action?: ReactNode
}

/** Props do cabeçalho da questão. */
export type QuestionHeaderProps = {
  question: QuestionToSolve
  /** O botão de reportar problema, no canto. */
  action?: ReactNode
}

/** Props das alternativas. */
export type QuestionAlternativesProps = {
  question: QuestionToSolve
  state: QuestionSolveState
  /** Enquanto a resposta vai ao servidor, nada muda. */
  disabled: boolean
  onSelect: (index: number) => void
  onCut: (index: number) => void
}

/** Props da linha de responder e do resultado. */
export type QuestionAnswerBarProps = {
  state: QuestionSolveState
  isSending: boolean
  hasNext: boolean
  onAnswer: () => void
  onNext: () => void
}

/** Props da navegação entre as questões. */
export type QuestionPagerProps = {
  position: number
  total: number
  onGo: (position: number) => void
}

/** Props das abas da questão. */
export type QuestionTabsProps = {
  question: QuestionToSolve
  state: QuestionSolveState
  tab: QuestionTab
  onTabChange: (tab: QuestionTab) => void
}

/** As abas da questão. */
export type QuestionTab = 'solution' | 'comments' | 'statistics' | 'history'

/** Props da aba Gabarito. */
export type QuestionSolutionPanelProps = { state: QuestionSolveState }

/** Props da aba Estatística. */
export type QuestionStatisticsPanelProps = {
  question: QuestionToSolve
  state: QuestionSolveState
}

/** Props das abas que só precisam da questão. */
export type QuestionPanelProps = { questionId: string }

/** Props do aviso da denúncia do aluno. */
export type QuestionReportNoticeProps = { report: MyQuestionReport }

/** Props da janela de denúncia. */
export type QuestionReportDialogProps = {
  question: QuestionToSolve
  /** O recorte aberto, para a denúncia entrar nas listas dele. */
  scope: QuestionListScope | null
}

/** Props do "Salvar no caderno" (regras de Questões, §4.9). */
export type SaveToNotebookDialogProps = { questionId: string }

/** Props do "Criar caderno" com os filtros (regras de Questões, §3.7). */
export type CreateNotebookFromFiltersProps = {
  courseId: string | null
  filters: QuestionFilters
  /** Quantas questões os filtros trazem, quando a lista responder. */
  total: number | undefined
  /** O instante da lista: o caderno leva as questões que ela mostra. */
  statusAt: string
}

/** Props da área de resolução. */
export type QuestionSolveAreaProps = {
  session: QuestionSession
  scope: QuestionListScope | null
}

/** Props do cabeçalho da resolução do caderno (regras de Questões, §4.8). */
export type NotebookSolveHeaderProps = {
  notebook: NotebookDetail | undefined
}
