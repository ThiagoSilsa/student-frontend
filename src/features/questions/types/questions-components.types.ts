// React
import type { ReactNode } from 'react'

// Types
import type { QuestionPageState } from '../hooks/use-question-page'
import type { QuestionSolveState } from '../lib/question-solver.lib'
import type { NotebookDetail } from '#/shared/types/notebook.types'
import type {
  MyQuestionReport,
  QuestionFilterKey,
  QuestionFilterOptions,
  QuestionFilters,
  QuestionListScope,
  QuestionScope,
  QuestionToSolve,
} from './questions.types'

/** Props da chave "Meu curso / Todas as questões" (regras de Questões, §2.4). */
export type QuestionScopeToggleProps = {
  /** O escopo em uso. */
  scope: QuestionScope
  /** O nome do curso ativo, para a linha de "Todas"; sem ele, a linha não diz o curso. */
  courseName: string | undefined
  onChange: (scope: QuestionScope) => void
}

/** Props da barra de filtros de Questões. */
export type QuestionsFilterBarProps = {
  filters: QuestionFilters
  /** As opções do curso, quando chegarem. */
  options: QuestionFilterOptions | undefined
  /** Quantas questões o recorte traz, quando a lista responder. */
  total: number | undefined
  /** Troca os valores de um filtro; a lista vazia tira o filtro (regras de Questões, §3.9). */
  onChange: (key: QuestionFilterKey, values: string[]) => void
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
  onAnswer: () => void
}

/** Props da navegação entre as páginas (regras de Questões, §4.12). */
export type QuestionPagerProps = {
  page: number
  pageCount: number
  pageSize: number
  total: number
  /** A primeira e a última posição da página. */
  range: { first: number; last: number }
  onGo: (page: number) => void
  /** Sem ele, o seletor do tamanho não aparece (a navegação de baixo). */
  onPageSizeChange?: (pageSize: number) => void
}

/** Props das abas da questão (§4.13). */
export type QuestionTabsProps = {
  question: QuestionToSolve
  state: QuestionSolveState
  /** A aba aberta, ou `null` com as abas fechadas. */
  tab: QuestionTab | null
  onTabChange: (tab: QuestionTab | null) => void
}

/** Props de uma questão da página (§4.10). */
export type QuestionCardProps = {
  question: QuestionToSolve
  state: QuestionSolveState
  /** A posição no recorte, a partir de 1. */
  position: number
  total: number
  /** Se é a questão ativa, a dos atalhos (§4.11). */
  active: boolean
  /** O recorte aberto: o curso com os filtros, ou o caderno. */
  scope: QuestionListScope | null
  isSending: boolean
  tab: QuestionTab | null
  onActivate: () => void
  onTabChange: (tab: QuestionTab | null) => void
  onSelect: (index: number) => void
  onCut: (index: number) => void
  onAnswer: () => void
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
  /** O curso ativo, ou `null` sem curso: o catálogo inteiro (§2.3). */
  courseId: string | null
  filters: QuestionFilters
  /** Quantas questões os filtros trazem, quando a lista responder. */
  total: number | undefined
  /** O instante da lista: o caderno leva as questões que ela mostra. */
  statusAt: string
}

/** Props da área de resolução. */
export type QuestionSolveAreaProps = {
  page: QuestionPageState
  scope: QuestionListScope | null
}

/** Props do cabeçalho da resolução do caderno (regras de Questões, §4.8). */
export type NotebookSolveHeaderProps = {
  notebook: NotebookDetail | undefined
}

/** Props do aviso da questão sozinha do caderno (regras de Questões, §4.15). */
export type SingleQuestionNoticeProps = {
  notebookId: string
  /** O código da questão, quando ela já chegou. */
  code: number | null
}
