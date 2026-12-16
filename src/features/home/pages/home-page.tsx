// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useHomeSummary } from '../hooks/use-home-summary'

// Lib
import { firstName, greetingPeriod } from '../lib/home-header.lib'
import { brasiliaHour } from '#/shared/lib/brasilia-week.lib'

// Components
import { HomeGrid } from '../components/home-grid'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/**
 * O Início do aluno (regras do Início): a saudação, o curso ativo (ou o aviso
 * de que não há curso, §2.6) e os cards na ordem do §9.2.
 */
export function HomePage() {
  const { t } = useTranslation('home')
  const { me, activeCourse } = useStudentCourse()
  // O curso vem de `/me`, e não da lista de cursos: logo depois de escolher
  // cursos, a lista pode chegar depois, e o Início não pode passar por "sem
  // curso" nesse meio-tempo (§2.6).
  const activeCourseId = me?.activeCourseId ?? null
  const summary = useHomeSummary(activeCourseId, me !== null)

  const title = t(`greeting.${greetingPeriod(brasiliaHour(new Date()))}`, {
    name: firstName(me?.name ?? ''),
  })
  // §2.2: o cabeçalho mostra só o nome do curso; a contagem foi para as datas (§2.7).
  const subtitle =
    activeCourseId === null
      ? t('no-course.subtitle')
      : (activeCourse?.name ?? summary.data?.course?.name)

  return (
    <PageLayout>
      <Header title={title} subtitle={subtitle} />

      {summary.isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="font-medium">{t('error.title')}</p>
          <Button variant="outline" onClick={() => void summary.refetch()}>
            {t('error.retry')}
          </Button>
        </div>
      ) : summary.data ? (
        <HomeGrid summary={summary.data} />
      ) : (
        // §9: o contorno do conteúdo, na mesma ordem dos cards (§9.2).
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          <Skeleton className="h-80 rounded-xl md:col-span-2" />
          <Skeleton className="h-80 rounded-xl md:col-span-2 lg:col-span-1" />
          <Skeleton className="h-72 rounded-xl md:col-span-2" />
          <Skeleton className="h-72 rounded-xl md:col-span-2 lg:col-span-1" />
        </div>
      )}
    </PageLayout>
  )
}
