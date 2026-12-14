'use client'

import { Navigate } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Loader2 } from 'lucide-react'

// Types
import type { ReactNode } from 'react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Components
import { Button } from '#/shared/components/ui/button'

/** A rota da escolha de cursos (regras de cursos e recorte, §5.5). */
export const ONBOARDING_PATH = '/onboarding'

/**
 * Guarda de curso da área do aluno: quem ainda não tem curso vai para a
 * escolha de cursos antes do Início (regras de cursos e recorte, §5.4).
 *
 * Fica dentro da guarda de sessão e do `StudentCourseProvider`.
 */
export function CourseGuard({ children }: { children: ReactNode }) {
  const { me, isLoading, isError, retry } = useStudentCourse()
  const { t } = useTranslation('common')

  if (isError) {
    return (
      <div
        role="alert"
        className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center"
      >
        <p className="text-foreground font-medium">{t('course.load-error')}</p>
        <Button variant="outline" onClick={retry}>
          {t('course.retry')}
        </Button>
      </div>
    )
  }

  if (isLoading || !me) {
    return (
      <div className="flex min-h-dvh items-center justify-center" aria-busy="true">
        <Loader2 aria-hidden="true" className="text-primary size-8 animate-spin" />
        <span className="sr-only">{t('course.loading')}</span>
      </div>
    )
  }

  if (me.courseIds.length === 0) {
    return <Navigate to={ONBOARDING_PATH} replace />
  }

  return <>{children}</>
}
