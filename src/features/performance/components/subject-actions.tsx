// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { BookOpen, Dumbbell } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { subjectLinks } from '../lib/performance.lib'

// Types
import type { SubjectActionsProps } from '../types/performance-components.types'

/**
 * Os atalhos de uma linha (regras de Desempenho, §4.10): "Resolver questões"
 * (desabilitado sem questões no recorte; em "Todas as questões" quando o
 * servidor diz, dentro de "Fora do edital", §4.21) e "Estudar assunto" (só
 * com conteúdo no Aprendizado do curso ativo).
 */
export function SubjectActions({ row, level }: SubjectActionsProps) {
  const { t } = useTranslation('performance')
  const links = subjectLinks(row, level)

  return (
    <div className="flex justify-end gap-1.5 whitespace-nowrap">
      {row.questionCount > 0 ? (
        <Button asChild size="sm" variant="outline" className="h-7 px-2 text-xs">
          <Link
            to="/questions"
            search={links.questions}
            aria-label={t(
              row.questionsScope === 'all' ? 'subjects.solve-all-label' : 'subjects.solve-label',
              { name: row.name },
            )}
          >
            <Dumbbell aria-hidden="true" className="size-3.5" />
            {t('subjects.solve')}
          </Link>
        </Button>
      ) : (
        <Button
          size="sm"
          variant="outline"
          className="h-7 px-2 text-xs"
          disabled
          aria-label={t('subjects.solve-none-label', { name: row.name })}
        >
          {t('subjects.solve-none')}
        </Button>
      )}
      {links.learn && (
        <Button asChild size="sm" variant="outline" className="h-7 px-2 text-xs">
          <Link
            to="/learn"
            search={links.learn}
            aria-label={t('subjects.study-label', { name: row.name })}
          >
            <BookOpen aria-hidden="true" className="size-3.5" />
            {t('subjects.study')}
          </Link>
        </Button>
      )}
    </div>
  )
}
