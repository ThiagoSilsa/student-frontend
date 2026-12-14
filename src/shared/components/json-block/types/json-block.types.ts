/** O papel de um trecho do JSON, que decide a cor dele. */
export type JsonTokenKind = 'key' | 'string' | 'number' | 'literal' | 'punctuation' | 'space'

/** Um trecho do JSON indentado, na ordem do texto. */
export type JsonToken = {
  kind: JsonTokenKind
  text: string
}

export type JsonBlockProps = {
  /** O valor a mostrar, indentado com dois espaços. */
  value: unknown
  className?: string
}
