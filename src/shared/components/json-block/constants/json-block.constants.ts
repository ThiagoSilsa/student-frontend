// Types
import type { JsonTokenKind } from '../types/json-block.types'

/**
 * A partir de quantos caracteres o bloco sai sem cor: cada trecho colorido é
 * um elemento, e um corpo grande, como um lote de webhook, deixaria o
 * diálogo lento.
 */
export const JSON_HIGHLIGHT_MAX_LENGTH = 20_000

/** A cor de cada trecho do JSON; o espaço fica na cor do bloco. */
export const JSON_TOKEN_CLASSES: Record<JsonTokenKind, string | undefined> = {
  key: 'text-primary',
  string: 'text-emerald-700 dark:text-emerald-300',
  number: 'text-sky-700 dark:text-sky-300',
  literal: 'text-amber-700 dark:text-amber-300',
  punctuation: 'text-muted-foreground',
  space: undefined,
}
