'use client'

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

/**
 * Guarda de curso da área do aluno: espera o aluno e os cursos dele
 * carregarem, para as telas já saberem se há curso ativo. Não manda ninguém
 * para a escolha de cursos: o curso não é obrigatório (regras de cursos e
 * recorte, §5.10; D57), e sem curso as telas mostram o catálogo inteiro ou o
 * convite a escolher um.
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

  return <>{children}</>
}
