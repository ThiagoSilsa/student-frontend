// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ArrowRight } from 'lucide-react'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Button } from '#/shared/components/ui/button'
import { MindMapNodeItem } from './mind-map-node-item'

// Constants
import { MIND_MAP_BRANCH_COLORS } from '../constants/learn.constants'

// Lib
import { cn } from '#/shared/lib/utils'

// Types
import type { MindMapViewProps } from '../types/learn-components.types'

/**
 * O mapa mental do assunto (regras de Aprendizado, §6): o centro e os ramos
 * numerados, cada um com os pontos, o "Para lembrar" e o link para o resumo
 * do curso que ele resume (§6.3).
 */
export function MindMapView({ map, onOpenSummary }: MindMapViewProps) {
  const { t } = useTranslation('learn')

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground text-sm">{t('map.hint')}</p>
      <div className="bg-primary text-primary-foreground mx-auto flex max-w-xl flex-col items-center gap-1 rounded-2xl px-6 py-4 text-center shadow-sm">
        <strong className="text-lg">{map.center}</strong>
        {map.subtitle && <small className="opacity-90">{map.subtitle}</small>}
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {map.branches.map((branch, index) => (
          <li
            key={index}
            className={cn(
              'bg-card flex flex-col gap-3 rounded-xl border border-t-4 px-4 py-3',
              MIND_MAP_BRANCH_COLORS[index % MIND_MAP_BRANCH_COLORS.length],
            )}
          >
            <h3 className="flex items-start gap-2 font-semibold">
              <span className="bg-muted flex size-6 shrink-0 items-center justify-center rounded-full text-xs">
                {index + 1}
              </span>
              <RichText as="inline" text={branch.text} />
            </h3>
            {branch.children && branch.children.length > 0 && (
              <ul className="flex flex-col gap-1.5 text-sm">
                {branch.children.map((child, childIndex) => (
                  <MindMapNodeItem key={childIndex} node={child} />
                ))}
              </ul>
            )}
            {branch.mnemonic && (
              <p className="bg-muted/50 rounded-md px-3 py-2 text-sm">
                <strong>{t('summary.mnemonic')}</strong>{' '}
                <RichText as="inline" text={branch.mnemonic} />
              </p>
            )}
            {branch.summaryId && (
              <Button
                variant="link"
                size="sm"
                className="h-auto max-w-full self-start px-0 text-left whitespace-normal"
                onClick={() => onOpenSummary(branch.summaryId ?? '')}
              >
                {t('map.open-summary', { title: branch.subtopic ?? branch.text })}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
