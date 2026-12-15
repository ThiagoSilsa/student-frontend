// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link, getRouteApi } from '@tanstack/react-router'

// Icons
import { ArrowLeft, Play } from 'lucide-react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useNotebookErrors } from '../hooks/use-notebook-errors'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'
import { NotebookErrorItem } from '../components/notebook-error-item'

// Lib
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { weekEndOf } from '#/shared/lib/weekly-error-notebook.lib'
import { recoveredPercent } from '../lib/notebook-tabs.lib'

const route = getRouteApi('/_private/notebooks/$notebookId_/errors')

/**
 * O caderno de erros antes de resolver (regras de Cadernos, §5.7 a §5.9;
 * D38): as questões da mais errada à menos errada, cada uma com resolver só
 * ela ou o assunto dela, e "Resolver o caderno" no fim. O caderno do aluno não
 * tem esta página: ela leva à resolução.
 */
export function NotebookErrorsPage() {
  const { t, i18n } = useTranslation('notebooks')
  const { notebookId } = route.useParams()
  const { activeCourse, isLoading: courseLoading } = useStudentCourse()
  const { notebook, errors } = useNotebookErrors(
    notebookId,
    activeCourse?.id ?? null,
    courseLoading,
  )
  const view = notebook.data
  const weekly = view?.kind === 'weekly_errors'

  const title =
    view && weekly && view.weekStart
      ? t('card.weekly-title', {
          from: formatCivilDayMonth(view.weekStart, i18n.language),
          to: formatCivilDayMonth(weekEndOf(view.weekStart), i18n.language),
        })
      : (view?.name ?? '')
  const percent = view ? recoveredPercent(view) : null
  const solveLink = view && (
    <Link
      to="/notebooks/$notebookId"
      params={{ notebookId }}
      search={{ position: view.nextPosition > 1 ? view.nextPosition : undefined }}
    >
      <Play aria-hidden="true" className="size-4" />
      {t('errors.solve-notebook')}
    </Link>
  )

  return (
    <PageLayout>
      <div className="flex flex-col gap-3">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground w-fit">
          <Link to="/notebooks" search={{ tab: 'weekly' }}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t('errors.back')}
          </Link>
        </Button>
        <Header
          isLoading={!view}
          title={title}
          subtitle={
            view && weekly
              ? `${t('errors.subtitle', { count: view.questionCount })} · ${t('errors.recovered', {
                  count: view.recoveredCount ?? 0,
                  percent: percent ?? 0,
                })}`
              : undefined
          }
        >
          {view && weekly && <Button asChild>{solveLink}</Button>}
        </Header>
      </div>

      {notebook.isError || errors.isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
          <p className="font-medium">{t('errors.error')}</p>
          <Button
            variant="outline"
            onClick={() => {
              void notebook.refetch()
              void errors.refetch()
            }}
          >
            {t('error.retry')}
          </Button>
        </div>
      ) : view && !weekly ? (
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <p className="font-medium">{t('errors.not-weekly')}</p>
          <Button asChild>{solveLink}</Button>
        </div>
      ) : !errors.data ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground text-sm">{t('errors.intro')}</p>
          <ol className="flex flex-col gap-3">
            {errors.data.data.map((item, index) => (
              <li key={item.questionId}>
                <NotebookErrorItem notebookId={notebookId} item={item} rank={index + 1} />
              </li>
            ))}
          </ol>
          <div className="flex flex-col items-start gap-2 border-t pt-4">
            <p className="text-sm">{t('errors.solve-notebook-hint')}</p>
            <Button asChild>{solveLink}</Button>
          </div>
        </div>
      )}
    </PageLayout>
  )
}
