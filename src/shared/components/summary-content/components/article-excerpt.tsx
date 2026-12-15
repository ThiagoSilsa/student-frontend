// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { ArticleExcerptProps } from '../types/summary-content.types'

/**
 * O artigo que abre o trecho da lei logo abaixo (regras de Aprendizado, §3.3);
 * no ponto de doutrina, o aviso de que não há texto de lei (§3.4). Sem trecho
 * nem doutrina, o artigo aparece sem botão.
 */
export function ArticleExcerpt({ article, excerpts, doctrine }: ArticleExcerptProps) {
  const { t } = useTranslation('summaryContent')
  const [open, setOpen] = useState(false)
  const panelId = useId()

  if (!article) return null
  if (excerpts.length === 0 && !doctrine) {
    return <span className="text-muted-foreground ml-1 text-xs whitespace-nowrap">{article}</span>
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t(open ? 'point.hide-excerpt' : 'point.show-excerpt', { article })}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'text-primary ml-1 rounded px-1 text-xs font-medium whitespace-nowrap underline-offset-2 hover:underline',
          'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
          open && 'bg-primary/10',
        )}
      >
        {article}
      </button>
      {open && (
        <div id={panelId} className="mt-2 flex flex-col gap-2">
          {excerpts.map((excerpt, index) => (
            <blockquote
              key={index}
              className="border-primary/40 bg-muted/40 border-l-2 px-3 py-2 text-sm"
            >
              <RichText text={excerpt} />
            </blockquote>
          ))}
          {doctrine && (
            <p className="text-muted-foreground text-xs italic">{t('point.doctrine-note')}</p>
          )}
        </div>
      )}
    </>
  )
}
