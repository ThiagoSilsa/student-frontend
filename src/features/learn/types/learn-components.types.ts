// Types
import type { MindMapNode } from '#/shared/types/study-catalog.types'
import type {
  LearnDiscipline,
  LearnMindMap,
  LearnSearchResult,
  LearnSummary,
  LearnTopicView,
  LearnView,
} from './learn.types'

/** Props do índice de assuntos. */
export type LearnTopicNavProps = {
  disciplines: LearnDiscipline[]
  activeTopicId: string | null
  /** As disciplinas abertas (regras de Aprendizado, §2.5). */
  openIds: readonly string[]
  onToggle: (disciplineId: string) => void
  onSelect: (topicId: string) => void
}

/** Props do texto da lei que o artigo abre. */
export type ArticleExcerptProps = {
  article: string | null
  excerpts: string[]
  doctrine: boolean
}

/** Props de uma história "Na prática". */
export type PracticeExampleProps = {
  text: string
  /** Se a história começa aberta (o botão "Abrir todos os exemplos"). */
  defaultOpen: boolean
}

/** Props de um ponto do resumo. */
export type StudyPointItemProps = {
  text: string
  article: string | null
  excerpts: string[]
  doctrine: boolean
  example: string | null
  examplesOpen: boolean
}

/** Props de uma tabela do resumo. */
export type SummaryTableProps = {
  columns: string[]
  rows: { cells: string[]; article: string | null; excerpts: string[] }[]
}

/** Props de um resumo na sanfona. */
export type SummaryPanelProps = {
  summary: LearnSummary
  open: boolean
  examplesOpen: boolean
  onToggle: () => void
}

/** Props do assunto aberto. */
export type TopicPanelProps = {
  topic: LearnTopicView
  view: LearnView
  focusSummaryId: string | null
  onViewChange: (view: LearnView, summaryId?: string) => void
}

/** Props dos resumos do assunto. */
export type TopicSummariesProps = {
  summaries: LearnSummary[]
  focusSummaryId: string | null
}

/** Props do mapa mental. */
export type MindMapViewProps = {
  map: LearnMindMap
  onOpenSummary: (summaryId: string) => void
}

/** Props de um nó do mapa. */
export type MindMapNodeItemProps = {
  node: MindMapNode
}

/** Props do resultado da busca. */
export type LearnSearchResultsProps = {
  result: LearnSearchResult
  onOpenSummary: (topicId: string, summaryId: string) => void
}

/** Props do campo de busca. */
export type LearnSearchBoxProps = {
  value: string
  onChange: (value: string) => void
}
