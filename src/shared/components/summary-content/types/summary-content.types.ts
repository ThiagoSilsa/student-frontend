// Types
import type { Summary } from '#/shared/types/study-catalog.types'
import type { SummaryRef } from '#/shared/types/summary-content.types'

/** O corpo de um resumo: o que o Aprendizado e a janela do gabarito mostram (regras de Aprendizado, §3.2). */
export type SummaryBody = Pick<Summary, 'idea' | 'sections' | 'pitfalls' | 'mnemonic'>

/** Props do corpo do resumo. */
export type SummaryContentProps = {
  summary: SummaryBody
  /** Se as histórias "Na prática" começam abertas (o botão "Abrir todos os exemplos"). */
  examplesOpen: boolean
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

/** Props da janela do resumo, com o botão que a abre (regras de Questões, §5.4). */
export type SummaryDialogProps = {
  summary: SummaryRef
  /** O texto do botão: o padrão, com um resumo; o título, com mais de um. */
  label: string
}

/** Props dos botões "Revisar o assunto no resumo" da correção (regras de Questões, §5.4). */
export type SummaryReviewButtonsProps = {
  /** Os resumos da questão, os do assunto principal primeiro. */
  summaries: readonly SummaryRef[]
}
