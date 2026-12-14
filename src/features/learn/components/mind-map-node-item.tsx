// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'
import { Badge } from '#/shared/components/ui/badge'
import { ArticleExcerpt } from './article-excerpt'
import { DoctrineBadge } from './doctrine-badge'

// Types
import type { MindMapNodeItemProps } from '../types/learn-components.types'

/**
 * Um ponto do mapa mental, com os filhos (regras de Aprendizado, §6.2): o
 * selo de pegadinha ou de doutrina, o texto e o artigo que abre o trecho.
 */
export function MindMapNodeItem({ node }: MindMapNodeItemProps) {
  const { t } = useTranslation('learn')
  const isGroup = !node.article && (node.children?.length ?? 0) > 0

  return (
    <li className="leading-relaxed">
      {node.pitfall && (
        <Badge
          variant="outline"
          className="mr-1 border-red-500/50 align-middle text-red-700 dark:text-red-300"
        >
          {t('point.pitfall')}
        </Badge>
      )}
      {node.doctrine && <DoctrineBadge />}
      <RichText as="inline" text={node.text} className={isGroup ? 'font-medium' : undefined} />
      <ArticleExcerpt
        article={node.article ?? null}
        excerpts={node.excerpts ?? []}
        doctrine={node.doctrine === true}
      />
      {node.children && node.children.length > 0 && (
        <ul className="border-border mt-1.5 ml-2 flex flex-col gap-1.5 border-l pl-3">
          {node.children.map((child, index) => (
            <MindMapNodeItem key={index} node={child} />
          ))}
        </ul>
      )}
    </li>
  )
}
