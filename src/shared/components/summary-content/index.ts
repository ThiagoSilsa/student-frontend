/**
 * O corpo do resumo (regras de Aprendizado, §3.2 a §3.6): o Aprendizado o
 * mostra na sanfona, e a correção das questões, na janela do resumo
 * (regras de Questões, §5.4; ADR 0005, adendo do resumo em shared).
 */
export { ArticleExcerpt } from './components/article-excerpt'
export { DoctrineBadge } from './components/doctrine-badge'
export { PracticeExample } from './components/practice-example'
export { StudyPointItem } from './components/study-point-item'
export { SummaryContent } from './components/summary-content'
export { SummaryDialog } from './components/summary-dialog'
export { SummaryReviewButtons } from './components/summary-review-buttons'
export { SummaryTable } from './components/summary-table'
export { useSummaryView } from './hooks/use-summary-view'
export type {
  ArticleExcerptProps,
  PracticeExampleProps,
  StudyPointItemProps,
  SummaryBody,
  SummaryContentProps,
  SummaryDialogProps,
  SummaryReviewButtonsProps,
  SummaryTableProps,
} from './types/summary-content.types'
