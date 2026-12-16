// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { ArrowLeft } from 'lucide-react'

// Components
import { Header } from '#/shared/components/header'
import { Button } from '#/shared/components/ui/button'

// Lib
import { formatCivilDayMonth } from '#/shared/lib/format-date.lib'
import { weekEndOf } from '#/shared/lib/weekly-error-notebook.lib'

// Types
import type { NotebookSolveHeaderProps } from '../types/questions-components.types'

/**
 * O título da resolução do caderno (regras de Questões, §4.8): o nome (ou a
 * semana, no caderno de erros), o progresso e o caminho de volta a Cadernos.
 */
export function NotebookSolveHeader({ notebook }: NotebookSolveHeaderProps) {
  const { t, i18n } = useTranslation('questions')

  const title = !notebook
    ? ''
    : notebook.kind === 'weekly_errors' && notebook.weekStart
      ? t('notebook-solve.weekly-title', {
          from: formatCivilDayMonth(notebook.weekStart, i18n.language),
          to: formatCivilDayMonth(weekEndOf(notebook.weekStart), i18n.language),
        })
      : (notebook.name ?? '')

  return (
    <div className="flex flex-col gap-3">
      <Button asChild variant="ghost" size="sm" className="text-muted-foreground w-fit">
        <Link to="/notebooks" search={notebook?.kind === 'weekly_errors' ? { tab: 'weekly' } : {}}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t('notebook-solve.back')}
        </Link>
      </Button>
      <Header
        isLoading={!notebook}
        title={title}
        subtitle={
          notebook
            ? t('notebook-solve.progress', {
                answered: notebook.progress.answered,
                count: notebook.questionCount,
                correct: notebook.progress.correct,
                wrong: notebook.progress.wrong,
              })
            : undefined
        }
      />
    </div>
  )
}
