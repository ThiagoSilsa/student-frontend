// React
import { useCallback, useEffect, useState } from 'react'

// Router
import { useNavigate } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Loader2, Search, X } from 'lucide-react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useCourseCatalog } from '../hooks/use-course-catalog'
import { useSaveMyCourses } from '#/shared/hooks/use-save-my-courses'
import { useDebouncedValue } from '#/shared/hooks/use-debounced-value'

// Lib
import {
  hasSelectionChanged,
  rememberCourses,
  selectionNote,
  toggleCourseSelection,
} from '../lib/course-selection.lib'

// Components
import { CourseOptionCard } from '../components/course-option-card'
import { CoursePagination } from '../components/course-pagination'
import { PublicPageShell } from '#/shared/components/public-page-shell'
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Skeleton } from '#/shared/components/ui/skeleton'

// Constants
import { COURSE_PAGE_SIZE } from '../constants/courses.constants'

// Types
import type { StudentCourse } from '#/shared/types/student-profile.types'

/** Para onde o aluno vai depois de escolher. */
const HOME_PATH = '/home'

/** O atraso da busca enquanto o aluno digita. */
const SEARCH_DELAY_MS = 300

/**
 * A escolha de cursos (regras de cursos e recorte, §5.5, §5.9, §5.11 e
 * §5.15 e §5.16): um convite, e não uma etapa obrigatória (D57). O aluno chega pelo
 * Início, pela barra lateral, por Minha conta ou pelas páginas que dependem
 * de um curso, marca e desmarca, confirma também sem curso (D59) e sempre
 * pode voltar ao Início sem mudar nada. O
 * catálogo tem um curso por edital, então a tela começa pela busca.
 */
export function OnboardingPage() {
  const { t } = useTranslation('courses')
  const navigate = useNavigate()
  const {
    me,
    courses: myCourses,
    isLoading: isLoadingMe,
    isLoadError: isStudentError,
    isFetching: isFetchingStudent,
    retry: retryStudent,
  } = useStudentCourse()
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, SEARCH_DELAY_MS)
  const [page, setPage] = useState(1)
  const catalog = useCourseCatalog(debouncedSearch, page)
  const save = useSaveMyCourses()

  // §5.16: sem os cursos do aluno carregados, nada se marca nem se confirma.
  const isStudentReady = me !== null && !isLoadingMe && !isStudentError
  const current = me?.courseIds ?? []
  const hasCourses = current.length > 0
  const [selected, setSelected] = useState<string[] | null>(null)
  const [known, setKnown] = useState<ReadonlyMap<string, StudentCourse>>(() => new Map())

  // Mudar a busca volta à primeira página (§5.9).
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  // Os cursos do aluno chegam marcados (§5.5), uma vez, quando a carga termina bem (§5.16).
  useEffect(() => {
    if (me && isStudentReady && selected === null) setSelected(me.courseIds)
  }, [isStudentReady, me, selected])

  // A faixa "Escolhidos" mostra os marcados que a busca não traz (§5.9).
  useEffect(() => {
    setKnown((prev) => rememberCourses(rememberCourses(prev, myCourses), catalog.data?.data ?? []))
  }, [myCourses, catalog.data])

  const chosen = selected ?? []
  const chosenCourses = chosen.flatMap((id) => {
    const course = known.get(id)
    return course ? [course] : []
  })
  const toggle = useCallback(
    (courseId: string) => setSelected((prev) => toggleCourseSelection(prev ?? [], courseId)),
    [],
  )

  const goHome = useCallback(() => {
    void navigate({ to: HOME_PATH })
  }, [navigate])

  const confirm = () => {
    if (!isStudentReady || selected === null) return
    if (!hasSelectionChanged(current, chosen)) {
      goHome()
      return
    }
    save.mutate(chosen, { onSuccess: goHome })
  }

  const note = selectionNote(current, chosen)
  const results = catalog.data?.data ?? []
  const total = catalog.data?.count ?? 0
  const totalPages = Math.ceil(total / COURSE_PAGE_SIZE)
  const from = (page - 1) * COURSE_PAGE_SIZE + 1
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
          {hasCourses ? null : (
            <p className="text-muted-foreground mx-auto max-w-2xl text-sm">
              {t('onboarding.optional')}
            </p>
          )}
        </header>

        <div className="relative mx-auto w-full max-w-xl">
          <Search
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.label')}
            className="bg-card h-11 pl-9"
          />
        </div>

        {chosenCourses.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
              {t('chosen.label')}
            </span>
            {chosenCourses.map((course) => (
              <button
                key={course.id}
                type="button"
                disabled={!isStudentReady || save.isPending}
                onClick={() => toggle(course.id)}
                aria-label={t('chosen.remove', { course: course.name })}
                title={course.name}
                className="border-primary/40 bg-primary/10 text-foreground hover:bg-primary/20 focus-visible:ring-ring flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {course.shortName}
                <X aria-hidden="true" className="size-3.5" />
              </button>
            ))}
          </div>
        ) : null}

        {isStudentError ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-medium">{t('onboarding.student-load-error')}</p>
            <Button variant="outline" onClick={retryStudent} disabled={isFetchingStudent}>
              {isFetchingStudent && <Loader2 aria-hidden="true" className="animate-spin" />}
              {t('onboarding.retry')}
            </Button>
          </div>
        ) : catalog.isError ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-medium">{t('onboarding.load-error')}</p>
            <Button variant="outline" onClick={() => void catalog.refetch()}>
              {t('onboarding.retry')}
            </Button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-56 rounded-xl" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <p className="text-muted-foreground py-10 text-center text-sm" role="status">
            {t('search.empty', { search: debouncedSearch.trim() })}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <div
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy={catalog.isFetching}
            >
              {results.map((course) => (
                <CourseOptionCard
                  key={course.id}
                  course={course}
                  selected={chosen.includes(course.id)}
                  disabled={!isStudentReady || save.isPending}
                  onToggle={toggle}
                />
              ))}
            </div>
            <p className="text-muted-foreground text-center text-sm" role="status">
              {t('search.range', { from, to: from + results.length - 1, count: total })}
            </p>
            <CoursePagination
              page={page}
              totalPages={totalPages}
              disabled={!isStudentReady || save.isPending || catalog.isFetching}
              onPageChange={setPage}
            />
          </div>
        )}

        <footer className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-center text-sm sm:text-left" aria-live="polite">
            {/* §5.15: confirmar vale também sem curso, e a linha diz o que acontece; antes de saber os cursos do aluno, nada. */}
            {selected === null || !isStudentReady
              ? null
              : note === 'selected'
                ? t('onboarding.selected', { count: chosen.length })
                : t(`onboarding.${note}`)}
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            {/* §5.11: o curso não é obrigatório; voltar não muda nada. */}
            <Button variant="ghost" onClick={goHome} disabled={save.isPending}>
              {t('onboarding.back')}
            </Button>
            <Button
              onClick={confirm}
              disabled={!isStudentReady || selected === null || save.isPending}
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
