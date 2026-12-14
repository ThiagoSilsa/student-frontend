// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { NotebookPen } from 'lucide-react'

// Hooks
import { useFilterInstant } from '../hooks/use-filter-instant'
import { useNotebookSolve } from '../hooks/use-notebook-solve'
import { useQuestionList } from '../hooks/use-question-list'
import { useQuestionSession } from '../hooks/use-question-session'

// Lib
import { clampPosition } from '../lib/question-navigation.lib'

// Components
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { NotebookSolveHeader } from '../components/notebook-solve-header'
import { QuestionSolveArea } from '../components/question-solve-area'

// Types
import type { QuestionListScope } from '../types/questions.types'

/**
 * Resolver um caderno (regras de Questões, §4.8; regras de Cadernos, §4): a
 * tela de Questões com as questões do caderno, na ordem dele, sem os filtros.
 * As respostas levam a origem "caderno" e o caderno.
 */
export function NotebookQuestionsPage() {
  const { t } = useTranslation('questions')
  const { notebookId, notebook, position, setPosition } = useNotebookSolve()
  const statusAt = useFilterInstant(notebookId)
  const scope = useMemo<QuestionListScope>(() => ({ kind: 'notebook', notebookId }), [notebookId])
  const list = useQuestionList({ scope, statusAt, position: clampPosition(position, undefined) })
  const session = useQuestionSession({
    scope,
    list: list.data,
    requestedPosition: position,
    setPosition,
  })

  return (
    <PageLayout>
      <NotebookSolveHeader notebook={notebook.data} />

      <div className="flex flex-col gap-4">
        {list.isError || notebook.isError ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="font-medium">{t('notebook-solve.error')}</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  void list.refetch()
                  void notebook.refetch()
                }}
              >
                {t('error.retry')}
              </Button>
              <Button asChild variant="ghost">
                <Link to="/notebooks">{t('notebook-solve.back')}</Link>
              </Button>
            </div>
          </div>
        ) : session.total === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <NotebookPen aria-hidden="true" className="text-muted-foreground size-8" />
            <p className="font-medium">{t('notebook-solve.empty')}</p>
            <Button asChild variant="outline">
              <Link to="/questions">{t('notebook-solve.go-to-questions')}</Link>
            </Button>
          </div>
        ) : (
          <QuestionSolveArea session={session} scope={scope} />
        )}
      </div>
    </PageLayout>
  )
}
