/** O tamanho do texto que a barra substitui, na escala do Tailwind. */
export type TextLineSkeletonSize = 'xs' | 'sm'

export type TextLineSkeletonProps = {
  /** `xs` para `text-xs` (linha de 16 px), `sm` para `text-sm` (linha de 20 px). */
  size?: TextLineSkeletonSize
  /** A largura da barra, como `w-40` ou `w-72 max-w-full`. */
  className?: string
  /** O lado da barra na linha: `end` para colunas de número. */
  align?: 'start' | 'end'
}
