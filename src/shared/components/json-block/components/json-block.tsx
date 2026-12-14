// React
import { useMemo } from 'react'

// Constants
import { JSON_HIGHLIGHT_MAX_LENGTH, JSON_TOKEN_CLASSES } from '../constants/json-block.constants'

// Lib
import { tokenizeJson } from '../lib/json-block.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { JsonBlockProps } from '../types/json-block.types'

/**
 * Um JSON indentado e colorido, com rolagem quando é longo: a chave na cor
 * primária, o texto em verde, o número em azul, o literal em âmbar e a
 * pontuação apagada. O JSON muito grande sai sem cor. Copiar o bloco leva o
 * texto puro.
 */
export function JsonBlock({ value, className }: JsonBlockProps) {
  const tokens = useMemo(() => tokenizeJson(value, JSON_HIGHLIGHT_MAX_LENGTH), [value])

  return (
    <pre
      className={cn(
        'bg-muted/40 border-border max-h-64 overflow-auto rounded-md border px-3 py-2 font-mono text-xs break-words whitespace-pre-wrap',
        className,
      )}
    >
      {tokens.map((token, index) => {
        const tokenClass = JSON_TOKEN_CLASSES[token.kind]
        return tokenClass ? (
          <span key={index} className={tokenClass}>
            {token.text}
          </span>
        ) : (
          token.text
        )
      })}
    </pre>
  )
}
