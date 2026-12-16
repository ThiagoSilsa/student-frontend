// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { NotebookPen } from 'lucide-react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useFilterInstant } from '../hooks/use-filter-instant'
import { useNotebookSolve } from '../hooks/use-notebook-solve'
import { useQuestionPage } from '../hooks/use-question-page'

// Components
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { NotebookSolveHeader } from '../components/notebook-solve-header'
import { SingleQuestionNotice } from '../components/single-question-notice'
import { QuestionSolveArea } from '../components/question-solve-area'

// Lib
import { isApiError } from '#/shared/lib/api-error'

// Types
import type { QuestionListScope } from '../types/questions.types'

/**
 * Resolver um caderno (regras de Questões, §4.8; regras de Cadernos, §4 e
 * §4.7): as páginas de Questões com as questões do caderno, na ordem dele, sem
 * os filtros. O "Continuar" chega com a posição da primeira não respondida
 * (§3.8). Do caderno de erros, pode chegar uma questão sozinha (§4.15). As
 * respostas levam a origem "caderno" e o caderno.
 */
export function NotebookQuestionsPage() {
  const { t } = useTranslation('questions')
  const { notebookId, questionId, notebook, paging, setPaging } = useNotebookSolve()
  const statusAt = useFilterInstant(notebookId)
  // §4.17: o curso ativo dá a disciplina do edital na trilha. Enquanto `/me`
  // carrega, a lista espera: sem isso, viria com as disciplinas do sistema e
  // seria buscada de novo com as do edital.
  const { activeCourseId, isLoading: courseLoading } = useStudentCourse()
  const scope = useMemo<QuestionListScope | null>(
    () =>
      courseLoading ? null : { kind: 'notebook', notebookId, questionId, courseId: activeCourseId },
    [courseLoading, notebookId, questionId, activeCourseId],
  )
  const page = useQuestionPage({ scope, statusAt, paging, setPaging })
  const { list } = page

  return (
    <PageLayout>
      <NotebookSolveHeader notebook={notebook.data} />
      {questionId && (
        <SingleQuestionNotice
          notebookId={notebookId}
          code={page.list.data?.data[0]?.code ?? null}
        />
      )}

      <div className="flex flex-col gap-4">
        {/* §4.15: só a recusa da questão fora do caderno diz isso; outra falha tem o "Tentar de novo". */}
        {questionId && isApiError(list.error) && list.error.code === 'QUESTAO_FORA_DO_CADERNO' ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="font-medium">{t('notebook-solve.single-missing')}</p>
            <Button asChild variant="outline">
              <Link to="/notebooks/$notebookId" params={{ notebookId }} search={{}}>
                {t('notebook-solve.single-whole')}
              </Link>
            </Button>
          </div>
        ) : list.isError || notebook.isError ? (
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
        ) : page.total === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <NotebookPen aria-hidden="true" className="text-muted-foreground size-8" />
            <p className="font-medium">{t('notebook-solve.empty')}</p>
            <Button asChild variant="outline">
              <Link to="/questions">{t('notebook-solve.go-to-questions')}</Link>
            </Button>
          </div>
        ) : (
          <QuestionSolveArea page={page} scope={scope} />
        )}
      </div>
    </PageLayout>
  )
}
