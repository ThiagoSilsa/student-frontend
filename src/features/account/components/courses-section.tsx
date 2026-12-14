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
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'

// Types
import type { StudentCourse } from '#/shared/types/student-profile.types'

/** Seus cursos (regras de conta e privacidade, §5): o ativo, trocar, remover e adicionar. */
export function CoursesSection() {
  const { t, i18n } = useTranslation('account')
  const { me, courses, activeCourse, switchCourse, isSwitching, isLoading } = useStudentCourse()
  const save = useSaveMyCourses()
  const [removing, setRemoving] = useState<StudentCourse | null>(null)
  const onlyOne = courses.length <= 1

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
      ) : (
        <ul className="flex flex-col gap-3">
          {courses.map((course) => {
            const isActive = course.id === activeCourse?.id
            const examDate = formatDayMonthYear(course.examDate, i18n.language)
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
                      examDate ? t('courses.exam-date', { date: examDate }) : t('courses.no-date'),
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
                  {!onlyOne && (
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
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {onlyOne && !isLoading && (
        <p className="text-muted-foreground mt-3 text-sm">{t('courses.last')}</p>
      )}
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open && !save.isPending) setRemoving(null)
        }}
        title={t('courses.confirm-title', { course: removing?.shortName ?? '' })}
        description={t('courses.confirm-text')}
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
