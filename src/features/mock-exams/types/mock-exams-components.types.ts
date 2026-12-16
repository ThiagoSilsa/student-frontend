// Types
import type { ReviewStatus } from '../lib/mock-exam-result.lib'
import type { ExamSession } from '../hooks/use-exam-session'
import type {
  AttemptResult,
  AttemptSummary,
  AttemptView,
  CompositionLine,
  Cutoff,
  MockExamListItem,
  MockExamVerdict,
} from './mock-exams.types'

/** Props do cartão do simulado na lista. */
export type MockExamCardProps = { exam: MockExamListItem }

/** Props da linha de números do simulado. */
export type MockExamFactsProps = {
  questionCount: number
  durationMinutes: number
  alternatives: number
}

/** Props do selo do resultado. */
export type VerdictBadgeProps = { verdict: MockExamVerdict | null }

/** Props da composição do simulado. */
export type CompositionTableProps = { composition: readonly CompositionLine[] }

/** Props do corte, antes de começar. */
export type CutoffRulesProps = { cutoff: Cutoff | null; totalPoints: number }

/** Props do histórico de tentativas. */
export type AttemptsTableProps = { attempts: readonly AttemptSummary[] }

/** Props do cronômetro. */
export type ExamTimerProps = { expiresAt: string; onTimeUp: () => void }

/** Um quadrado da grade de questões. */
export type ExamGridItem = {
  position: number
  /** Na prova: marcada ou não. Na revisão: certa, errada ou em branco. */
  status: 'marked' | 'empty' | ReviewStatus
}

/** Props da grade de questões. */
export type ExamGridProps = {
  items: readonly ExamGridItem[]
  current: number | null
  label: string
  onOpen: (position: number) => void
}

/** Props da prova. */
export type ExamViewProps = { attempt: AttemptView; session: ExamSession }

/** Props do resultado. */
export type ResultViewProps = {
  attempt: AttemptView
  review: number | null
  onReview: (position: number | null) => void
}

/** Props dos números do resultado. */
export type ResultSummaryProps = { attempt: AttemptView; result: AttemptResult }

/** Props da nota como no edital. */
export type ScoreTableProps = { result: AttemptResult }

/** Props das condições do corte e do resultado. */
export type CutoffResultProps = { result: AttemptResult }

/** Props da revisão de uma questão. */
export type ReviewPanelProps = {
  attempt: AttemptView
  position: number
  onGo: (position: number | null) => void
}
