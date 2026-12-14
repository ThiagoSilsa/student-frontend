// Components
import { RichText } from '#/shared/components/rich-text'
import { ArticleExcerpt } from './article-excerpt'
import { DoctrineBadge } from './doctrine-badge'
import { PracticeExample } from './practice-example'

// Types
import type { StudyPointItemProps } from '../types/learn-components.types'

/**
 * Um ponto do resumo (regras de Aprendizado, §3.2 a §3.5): o selo de
 * doutrina, o texto, o artigo que abre o trecho e a história "Na prática".
 */
export function StudyPointItem({
  text,
  article,
  excerpts,
  doctrine,
  example,
  examplesOpen,
}: StudyPointItemProps) {
  return (
    <li className="leading-relaxed">
      {doctrine && <DoctrineBadge />}
      <RichText as="inline" text={text} />
      <ArticleExcerpt article={article} excerpts={excerpts} doctrine={doctrine} />
      {example && <PracticeExample text={example} defaultOpen={examplesOpen} />}
    </li>
  )
}
