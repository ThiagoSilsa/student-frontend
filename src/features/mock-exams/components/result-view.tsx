// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { RotateCcw, TimerOff } from 'lucide-react'

// Hooks
import { useStartMockExam } from '../hooks/use-start-mock-exam'

// Components
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/shared/components/ui/card'
import { CourseLeftNotice } from './course-left-notice'
import { CutoffResult } from './cutoff-result'
import { ExamGrid } from './exam-grid'
import { ResultSummary } from './result-summary'
import { ReviewPanel } from './review-panel'
import { ScoreTable } from './score-table'

// Lib
import { reviewStatus } from '../lib/mock-exam-result.lib'

// Types
import type { ResultViewProps } from '../types/mock-exams-components.types'

/**
 * O resultado (regras de Simulados, §7): os números, a nota como no edital, o
 * corte e o veredito, a grade da revisão e o refazer. De um curso que o aluno
 * deixou, só para leitura, com o aviso e sem refazer (§2.4, D60).
 */
export function ResultView({ attempt, review, onReview }: ResultViewProps) {
  const { t } = useTranslation('mockExams')
  const start = useStartMockExam()
  const result = attempt.result
  if (!result) return null

  const items = attempt.questions.map((question, index) => ({
    position: index + 1,
    status: reviewStatus(question),
  }))

  return (
    <div className="flex flex-col gap-4">
      {attempt.courseLeft && <CourseLeftNotice />}
      {attempt.timedOut && (
        <p className="bg-muted/50 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm">
          <TimerOff aria-hidden="true" className="text-primary size-4 shrink-0" />
          {t('result.timed-out')}
        </p>
      )}
      <ResultSummary attempt={attempt} result={result} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="gap-3 py-5">
          <CardHeader className="px-5">
            <CardTitle className="text-base">{t('result.score-title')}</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <ScoreTable result={result} />
          </CardContent>
        </Card>
        <Card className="gap-3 py-5">
          <CardHeader className="px-5">
            <CardTitle className="text-base">{t('result.cutoff-title')}</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <CutoffResult result={result} />
          </CardContent>
        </Card>
      </div>

      <Card className="gap-3 py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-base">{t('result.review-title')}</CardTitle>
          <p className="text-muted-foreground text-sm">{t('result.review-hint')}</p>
        </CardHeader>
        <CardContent className="px-5">
          <ExamGrid
            items={items}
            current={review}
            label={t('result.review-grid')}
            onOpen={onReview}
          />
        </CardContent>
      </Card>

      {review !== null && <ReviewPanel attempt={attempt} position={review} onGo={onReview} />}

      {attempt.courseLeft ? null : (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => start.mutate(attempt.mockExamId)} disabled={start.isPending}>
            <RotateCcw aria-hidden="true" className="size-4" />
            {t('result.retry')}
          </Button>
          <Button asChild variant="outline">
            <Link to="/mock-exams/$mockExamId" params={{ mockExamId: attempt.mockExamId }}>
              {t('result.back-to-exam')}
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
