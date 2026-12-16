// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ChevronLeft, ChevronRight, Send } from 'lucide-react'

// Components
import { ConfirmDialog } from '#/shared/components/confirm-dialog'
import { AlternativeList } from '#/shared/components/question-view'
import { RichText } from '#/shared/components/rich-text'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent } from '#/shared/components/ui/card'
import { ExamGrid } from './exam-grid'
import { ExamShortcutsHint } from './exam-shortcuts-hint'
import { ExamTimer } from './exam-timer'

// Lib
import { examAppearance } from '../lib/mock-exam-session.lib'

// Types
import type { ExamViewProps } from '../types/mock-exams-components.types'

/**
 * A prova (regras de Simulados, §4): uma questão por vez, sem correção, com o
 * cronômetro, a grade e a entrega com confirmação.
 */
export function ExamView({ attempt, session }: ExamViewProps) {
  const { t } = useTranslation('mockExams')
  const { question, position, total, choice, cut } = session
  if (!question) return null

  const items = attempt.questions.map((item, index) => ({
    position: index + 1,
    status: (session.choices[item.id] ?? null) === null ? ('empty' as const) : ('marked' as const),
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('exam.position', { position, total })}</p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={position <= 1}
              onClick={() => session.go(position - 1)}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              {t('exam.previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={position >= total}
              onClick={() => session.go(position + 1)}
            >
              {t('exam.next')}
              <ChevronRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        <Card className="gap-5 py-5">
          <CardContent className="flex flex-col gap-5 px-5">
            <header className="flex flex-col gap-1">
              <h2 className="font-mono text-sm font-semibold">
                {t('exam.code', { code: question.code })}
              </h2>
              <p className="text-muted-foreground text-sm">{question.sectionName}</p>
            </header>
            <RichText text={question.statement} className="text-[0.95rem] leading-relaxed" />
            <AlternativeList
              alternatives={question.alternatives}
              appearanceOf={(index) => examAppearance(index, choice, cut)}
              cut={cut}
              locked={session.submitting}
              onSelect={session.select}
              onCut={session.toggleCut}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-muted-foreground text-sm">
                {choice === null ? t('exam.unmarked') : t('exam.marked-hint')}
              </p>
              {position < total ? (
                <Button variant="outline" onClick={() => session.go(position + 1)}>
                  {t('exam.next-question')}
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              ) : (
                <Button onClick={() => session.setConfirming(true)}>
                  <Send aria-hidden="true" className="size-4" />
                  {t('exam.deliver')}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
        <ExamShortcutsHint />
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
        <Card className="gap-4 py-4">
          <CardContent className="flex flex-col gap-4 px-4">
            <div className="flex items-center justify-between gap-2">
              <ExamTimer expiresAt={attempt.expiresAt} onTimeUp={session.refreshAttempt} />
              <Button size="sm" onClick={() => session.setConfirming(true)}>
                {t('exam.deliver')}
              </Button>
            </div>
            <p className="text-muted-foreground text-xs">
              {t('exam.marked-count', { marked: session.marked, total })}
            </p>
            <ExamGrid items={items} current={position} label={t('exam.grid')} onOpen={session.go} />
          </CardContent>
        </Card>
      </aside>

      <ConfirmDialog
        open={session.confirming}
        onOpenChange={session.setConfirming}
        title={t('deliver.title')}
        description={
          session.blank > 0 ? t('deliver.blank', { count: session.blank }) : t('deliver.all-marked')
        }
        confirmLabel={t('deliver.confirm')}
        cancelLabel={t('deliver.cancel')}
        variant="default"
        keepOpenOnConfirm
        isLoading={session.submitting}
        onConfirm={session.submit}
      />
    </div>
  )
}
