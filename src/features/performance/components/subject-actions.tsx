// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Icons
import { BookOpen, Dumbbell } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '#/shared/components/ui/tooltip'

// Lib
import { subjectLinks } from '../lib/performance.lib'

// Types
import type { SubjectActionsProps } from '../types/performance-components.types'

/** O botão de ícone; no toque (`pointer-coarse`), ele cresce para o texto e para o dedo (§4.22). */
const SHORTCUT_BUTTON =
  'size-7 text-xs pointer-coarse:h-9 pointer-coarse:w-auto pointer-coarse:px-2.5'
/** O texto ao lado do ícone, só no toque, onde não há tooltip (§4.22). */
const SHORTCUT_TOUCH_TEXT = 'hidden pointer-coarse:inline'
/** O desabilitado não reage ao mouse nem leva o cursor de mão (D62). */
const SHORTCUT_DISABLED =
  'text-muted-foreground cursor-not-allowed opacity-50 hover:bg-background hover:text-muted-foreground active:scale-100 dark:hover:bg-input/30'

/**
 * Os atalhos de uma linha (regras de Desempenho, §4.10): "Resolver questões"
 * (desabilitado sem questões no recorte; em "Todas as questões" quando o
 * servidor diz, dentro de "Fora do edital", §4.21) e "Estudar assunto" (só
 * com conteúdo no Aprendizado do curso ativo). Botões de ícone, com o nome
 * para o leitor de tela e o texto no tooltip; no toque, sem tooltip, o texto
 * aparece ao lado do ícone (§4.22).
 */
export function SubjectActions({ row, level }: SubjectActionsProps) {
  const { t } = useTranslation('performance')
  const links = subjectLinks(row, level)
  // Sem questões: "no curso" só quando a conta foi a do curso (§4.10); senão, o catálogo inteiro (§4.21).
  const none =
    row.questionsScope === 'course'
      ? {
          text: t('subjects.solve-none'),
          label: t('subjects.solve-none-label', { name: row.name }),
        }
      : {
          text: t('subjects.solve-none-all'),
          label: t('subjects.solve-none-all-label', { name: row.name }),
        }

  return (
    <div className="flex justify-end gap-1 whitespace-nowrap pointer-coarse:gap-2">
      {row.questionCount > 0 ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild size="icon-sm" variant="outline" className={SHORTCUT_BUTTON}>
              <Link
                to="/questions"
                search={links.questions}
                aria-label={t(
                  row.questionsScope === 'all'
                    ? 'subjects.solve-all-label'
                    : 'subjects.solve-label',
                  { name: row.name },
                )}
              >
                <Dumbbell aria-hidden="true" className="size-3.5" />
                <span aria-hidden="true" className={SHORTCUT_TOUCH_TEXT}>
                  {t('subjects.solve')}
                </span>
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{t('subjects.solve')}</TooltipContent>
        </Tooltip>
      ) : (
        // `aria-disabled`, e não `disabled`: continua no foco, para o tooltip dizer o motivo.
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-disabled="true"
              aria-label={none.label}
              className={`${SHORTCUT_BUTTON} ${SHORTCUT_DISABLED}`}
            >
              <Dumbbell aria-hidden="true" className="size-3.5" />
              <span aria-hidden="true" className={SHORTCUT_TOUCH_TEXT}>
                {none.text}
              </span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{none.text}</TooltipContent>
        </Tooltip>
      )}
      {links.learn && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild size="icon-sm" variant="outline" className={SHORTCUT_BUTTON}>
              <Link
                to="/learn"
                search={links.learn}
                aria-label={t('subjects.study-label', { name: row.name })}
              >
                <BookOpen aria-hidden="true" className="size-3.5" />
                <span aria-hidden="true" className={SHORTCUT_TOUCH_TEXT}>
                  {t('subjects.study')}
                </span>
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{t('subjects.study')}</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
