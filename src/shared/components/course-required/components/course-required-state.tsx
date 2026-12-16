// Router
import { Link } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ArrowRight, Compass } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { cn } from '#/shared/lib/utils'

// Constants
import { COURSE_CHOICE_PATH } from '../constants/course-required.constants'

// Types
import type { CourseRequiredStateProps } from '../types/course-required.types'

/**
 * O estado de uma página que só existe com um curso, para o aluno sem curso
 * (regras de cursos e recorte, §5.14 e §5.17; D57 e D65): o ícone, o título, o motivo e
 * "Escolher curso", que abre a escolha de cursos (§5.5).
 */
export function CourseRequiredState({ part, className }: CourseRequiredStateProps) {
  const { t } = useTranslation('courseRequired')

  return (
    <section
      aria-labelledby={`course-required-${part}`}
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center',
        className,
      )}
    >
      <span className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-full">
        <Compass aria-hidden="true" className="size-6" />
      </span>
      <h2 id={`course-required-${part}`} className="text-lg font-semibold">
        {t(`${part}.title`)}
      </h2>
      <p className="text-muted-foreground max-w-md text-sm">{t(`${part}.description`)}</p>
      <Button asChild className="mt-1">
        <Link to={COURSE_CHOICE_PATH}>
          {t('action')}
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  )
}
