// React
import { Fragment } from 'react'

// Lib
import { cn } from '#/shared/lib/utils'
import { parseRichText } from '../lib/rich-text.lib'

// Components
import { RichFigure } from './rich-figure'

// Types
import type { RichLine, RichTextProps } from '../types/rich-text.types'

/** Os pedaços de uma linha. */
function RichLineContent({ line }: { line: RichLine }) {
  return line.map((inline, index) => {
    if (inline.kind === 'bold') return <strong key={index}>{inline.text}</strong>
    if (inline.kind === 'figure') {
      return <RichFigure key={index} name={inline.name} label={inline.label} />
    }
    return <Fragment key={index}>{inline.text}</Fragment>
  })
}

/** As linhas de um parágrafo, com a quebra entre elas. */
function RichLines({ lines }: { lines: RichLine[] }) {
  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      <RichLineContent line={line} />
    </Fragment>
  ))
}

/**
 * O texto do conteúdo (enunciado, alternativa, comentário, trecho de lei)
 * com parágrafos, quebras, negrito e figuras (regras de Questões, §5.2).
 * Serve a Questões, Aprendizado e Quiz.
 */
export function RichText({ text, as = 'block', className }: RichTextProps) {
  const paragraphs = parseRichText(text)

  if (as === 'inline') {
    return (
      <span className={className}>
        {paragraphs.map((lines, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <>
                <br />
                <br />
              </>
            )}
            <RichLines lines={lines} />
          </Fragment>
        ))}
      </span>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      {paragraphs.map((lines, index) => (
        <p key={index}>
          <RichLines lines={lines} />
        </p>
      ))}
    </div>
  )
}
