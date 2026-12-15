// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Toast
import { toast } from 'sonner'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { BookOpen, CircleCheck, Plus } from 'lucide-react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useSaveMyCourses } from '#/shared/hooks/use-save-my-courses'

// Components
import { ConfirmDialog } from '#/shared/components/confirm-dialog'
import { SectionCard } from '#/shared/components/section-card'
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'
import { AccountSectionSkeleton } from './account-section-state'

// Lib
import { courseExamDateStatus } from '#/shared/lib/course-exam-date.lib'
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'

// Types
import type { StudentCourse } from '#/shared/types/student-profile.types'

/**
 * Seus cursos (regras de conta e privacidade, §5): o ativo, trocar, remover e
 * adicionar. Todo curso tem "Remover", também o último (§5.5; D57).
 */
export function CoursesSection() {
  const { t, i18n } = useTranslation('account')
  const { me, courses, activeCourseId, switchCourse, isSwitching, isLoading } = useStudentCourse()
  const save = useSaveMyCourses()
  const [removing, setRemoving] = useState<StudentCourse | null>(null)
  // §5.5: a confirmação do último curso diz o que muda sem curso.
  const removingLast = removing !== null && courses.length <= 1

  const confirmRemove = () => {
    if (!me || !removing) return
    const target = removing
    save.mutate(
      me.courseIds.filter((id) => id !== target.id),
      {
        onSuccess: () => {
          toast.success(t('courses.removed'))
          setRemoving(null)
        },
      },
    )
  }

  return (
    <SectionCard
      icon={BookOpen}
      title={t('courses.title')}
      description={t('courses.description')}
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/onboarding">
            <Plus aria-hidden="true" />
            {t('courses.add')}
          </Link>
        </Button>
      }
      wrapAction
    >
      {isLoading ? (
        <AccountSectionSkeleton />
      ) : courses.length === 0 ? (
        // Sem curso, a frase fica no lugar da lista, e não ao lado de uma lista vazia.
        me?.courseIds.length === 0 && (
          <p className="text-muted-foreground text-sm" role="status">
            {t('courses.empty')}
          </p>
        )
      ) : (
        <ul className="flex flex-col gap-3">
          {courses.map((course) => {
            const isActive = course.id === activeCourseId
            const exam = courseExamDateStatus(course)
            return (
              <li
                key={course.id}
                className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                aria-current={isActive ? 'true' : undefined}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{course.name}</p>
                    {isActive && (
                      <Badge variant="secondary" className="gap-1">
                        <CircleCheck className="size-3.5" aria-hidden="true" />
                        {t('courses.active')}
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {[
                      t(`courses.kind.${course.kind}`),
                      course.board ? t('courses.board', { board: course.board }) : null,
                      exam.kind === 'scheduled'
                        ? t('courses.exam-date', {
                            date: formatDayMonthYear(exam.date, i18n.language),
                          })
                        : t(exam.kind === 'postponed' ? 'courses.postponed' : 'courses.no-date'),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {!isActive && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isSwitching || save.isPending}
                      onClick={() => switchCourse(course.id)}
                    >
                      {t('courses.make-active')}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    aria-label={t('courses.remove-label', { course: course.shortName })}
                    disabled={save.isPending}
                    onClick={() => setRemoving(course)}
                  >
                    {t('courses.remove')}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open && !save.isPending) setRemoving(null)
        }}
        title={t('courses.confirm-title', { course: removing?.shortName ?? '' })}
        description={t(removingLast ? 'courses.confirm-text-last' : 'courses.confirm-text')}
        confirmLabel={t('courses.confirm')}
        cancelLabel={t('courses.cancel')}
        onConfirm={confirmRemove}
        variant="destructive"
        isLoading={save.isPending}
        keepOpenOnConfirm
      />
    </SectionCard>
  )
}
