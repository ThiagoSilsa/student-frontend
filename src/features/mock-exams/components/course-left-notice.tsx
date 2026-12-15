// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { Info } from 'lucide-react'

/**
 * O aviso do resultado de um curso que o aluno deixou (regras de Simulados,
 * §2.4; D60): discreto, acima do resultado, com o link para escolher o curso
 * de novo.
 */
export function CourseLeftNotice() {
  const { t } = useTranslation('mockExams')
  return (
    <p className="bg-muted/50 text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border px-4 py-3 text-sm">
      <Info aria-hidden="true" className="text-primary size-4 shrink-0" />
      <span>{t('result.course-left')}</span>
      <Link
        to="/onboarding"
        className="text-primary font-medium underline-offset-4 hover:underline"
      >
        {t('result.course-left-link')}
      </Link>
    </p>
  )
}
