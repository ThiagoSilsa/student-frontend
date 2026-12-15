// Router
import { Link } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Compass } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'

// Constants
import { COURSE_CHOICE_PATH } from '../constants/course-required.constants'

// Types
import type { CourseRequiredNoteProps } from '../types/course-required.types'

/**
 * A versão curta do estado de escolher curso, numa linha, para a parte de uma
 * página que só existe com um curso (a coluna "Turma" do Desempenho; regras
 * de cursos e recorte, §5.14).
 */
export function CourseRequiredNote({ part, className }: CourseRequiredNoteProps) {
  const { t } = useTranslation('courseRequired')

  return (
    <p className={cn('text-muted-foreground flex items-start gap-1.5 text-sm', className)}>
      <Compass aria-hidden="true" className="mt-px size-4 shrink-0" />
      {/* O texto e o link quebram juntos, ao lado do ícone, na tela estreita. */}
      <span>
        {t(`${part}.note`)}{' '}
        <Link
          to={COURSE_CHOICE_PATH}
          className="text-primary font-medium underline-offset-4 hover:underline"
        >
          {t('action')}
        </Link>
      </span>
    </p>
  )
}
