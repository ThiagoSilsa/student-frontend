// Types
import type { TextLineSkeletonSize } from '../types/text-line-skeleton.types'

/**
 * A altura da linha de texto e a da barra dentro dela. A linha guarda a altura
 * que o texto vai ocupar, para nada se mexer quando ele entra; a barra fica um
 * pouco mais baixa, na altura das letras.
 */
export const TEXT_LINE_SKELETON_SIZES: Record<TextLineSkeletonSize, { line: string; bar: string }> =
  {
    xs: { line: 'h-4', bar: 'h-3' },
    sm: { line: 'h-5', bar: 'h-3.5' },
  }
