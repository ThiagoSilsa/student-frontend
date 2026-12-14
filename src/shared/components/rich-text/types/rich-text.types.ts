/** Um pedaço de uma linha do texto rico. */
export type RichInline =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  /** `[[fig:nome]]` ou `[[fig:nome|rótulo]]`: uma figura do conteúdo. */
  | { kind: 'figure'; name: string; label: string | null }

/** Uma linha: os pedaços em ordem. */
export type RichLine = RichInline[]

/** Um parágrafo: as linhas, separadas por quebra simples no texto. */
export type RichParagraph = RichLine[]

/** Props do texto rico. */
export type RichTextProps = {
  /** O texto do conteúdo, com as marcações. */
  text: string
  /**
   * Como o texto entra na tela: `block` divide em parágrafos (enunciado,
   * comentário); `inline` escreve tudo num `span`, com as quebras de linha
   * (alternativa, trecho curto).
   */
  as?: 'block' | 'inline'
  className?: string
}

/** Props de uma figura do conteúdo. */
export type RichFigureProps = {
  name: string
  label: string | null
}
