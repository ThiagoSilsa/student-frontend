// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { Crosshair } from 'lucide-react'

// Types
import type { SingleQuestionNoticeProps } from '../types/questions-components.types'

/**
 * O aviso de que a resolução mostra só uma questão do caderno, com o caminho
 * para o caderno inteiro (regras de Questões, §4.15; regras de Cadernos,
 * §5.8).
 */
export function SingleQuestionNotice({ notebookId, code }: SingleQuestionNoticeProps) {
  const { t } = useTranslation('questions')

  return (
    <div className="bg-muted/50 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-4 py-3 text-sm">
      <Crosshair aria-hidden="true" className="text-primary size-4 shrink-0" />
      <p className="font-medium">
        {code === null ? t('notebook-solve.single') : t('notebook-solve.single-code', { code })}
      </p>
      <Link
        to="/notebooks/$notebookId"
        params={{ notebookId }}
        search={{}}
        className="text-primary underline-offset-4 hover:underline"
      >
        {t('notebook-solve.single-whole')}
      </Link>
    </div>
  )
}
