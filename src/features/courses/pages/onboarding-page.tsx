// React
import { useCallback, useEffect, useState } from 'react'

// Router
import { useNavigate } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Loader2 } from 'lucide-react'

// Providers
import { useAuth } from '#/app/providers/auth-provider'
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useCourseCatalog } from '../hooks/use-course-catalog'
import { useSaveMyCourses } from '../hooks/use-save-my-courses'

// Lib
import {
  canConfirmSelection,
  hasSelectionChanged,
  toggleCourseSelection,
} from '../lib/course-selection.lib'

// Components
import { CourseOptionCard } from '../components/course-option-card'
import { PublicPageShell } from '#/shared/components/public-page-shell'
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'

/** Para onde o aluno vai depois de escolher. */
const HOME_PATH = '/home'

/**
 * A escolha de cursos (regras de cursos e recorte, §5.4 e §5.5): no primeiro
 * acesso, o aluno escolhe um ou mais cursos; depois, volta aqui por
 * "Adicionar curso" para marcar e desmarcar.
 */
export function OnboardingPage() {
  const { t } = useTranslation('courses')
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { me, isLoading: isLoadingMe } = useStudentCourse()
  const catalog = useCourseCatalog()
  const save = useSaveMyCourses()

  const current = me?.courseIds ?? []
  const hasCourses = current.length > 0
  const [selected, setSelected] = useState<string[] | null>(null)

  // Os cursos do aluno chegam marcados (§5.5), uma vez, quando o aluno carrega.
  useEffect(() => {
    if (me && selected === null) setSelected(me.courseIds)
  }, [me, selected])

  const chosen = selected ?? []
  const toggle = useCallback(
    (courseId: string) => setSelected((prev) => toggleCourseSelection(prev ?? [], courseId)),
    [],
  )

  const goHome = useCallback(() => {
    void navigate({ to: HOME_PATH })
  }, [navigate])

  const confirm = () => {
    if (!hasSelectionChanged(current, chosen)) {
      goHome()
      return
    }
    save.mutate(chosen, { onSuccess: goHome })
  }

  const isLoading = isLoadingMe || catalog.isPending

  return (
    <PublicPageShell>
      <section className="flex w-full max-w-5xl flex-col gap-6" aria-labelledby="onboarding-title">
        <header className="flex flex-col gap-2 text-center">
          <h1 id="onboarding-title" className="text-2xl font-semibold tracking-tight">
            {t(hasCourses ? 'onboarding.title-edit' : 'onboarding.title')}
          </h1>
          <p className="text-muted-foreground mx-auto max-w-2xl text-sm">
            {t('onboarding.description')}
          </p>
        </header>

        {catalog.isError ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-medium">{t('onboarding.load-error')}</p>
            <Button variant="outline" onClick={() => void catalog.refetch()}>
              {t('onboarding.retry')}
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-56 rounded-xl" />
                ))
              : catalog.data?.map((course) => (
                  <CourseOptionCard
                    key={course.id}
                    course={course}
                    selected={chosen.includes(course.id)}
                    disabled={save.isPending}
                    onToggle={toggle}
                  />
                ))}
          </div>
        )}

        <footer className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-center text-sm sm:text-left" aria-live="polite">
            {canConfirmSelection(chosen)
              ? t('onboarding.selected', { count: chosen.length })
              : t('onboarding.none-selected')}
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            {hasCourses ? (
              <Button variant="ghost" onClick={goHome} disabled={save.isPending}>
                {t('onboarding.back')}
              </Button>
            ) : (
              <Button variant="ghost" onClick={logout} disabled={save.isPending}>
                {t('onboarding.logout')}
              </Button>
            )}
            <Button
              onClick={confirm}
              disabled={isLoading || !canConfirmSelection(chosen) || save.isPending}
            >
              {save.isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
              {t('onboarding.confirm')}
            </Button>
          </div>
        </footer>
      </section>
    </PublicPageShell>
  )
}
