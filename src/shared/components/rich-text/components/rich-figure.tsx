// i18n
import { useTranslation } from 'react-i18next'

// Constants
import { RICH_TEXT_FIGURES } from '../constants/rich-text-figures'

// Types
import type { RichFigureProps } from '../types/rich-text.types'

/**
 * Uma figura do conteúdo, no tamanho da letra. Sem rótulo, o nome acessível é
 * só "ícone": dizer o comando entregaria a resposta (como no simulador
 * antigo). A figura que o sistema não conhece aparece como "[figura]"
 * (regras de Questões, §5.2).
 */
export function RichFigure({ name, label }: RichFigureProps) {
  const { t } = useTranslation('richText')
  // `hasOwn`: um nome como `constructor` não pode achar o `Object` herdado.
  const Figure = Object.hasOwn(RICH_TEXT_FIGURES, name) ? RICH_TEXT_FIGURES[name] : undefined

  if (!Figure) {
    return <span className="text-muted-foreground">{label ?? t('unknownFigure')}</span>
  }

  const drawing = (
    <span className="inline-block size-[1.15em] align-[-0.2em]">
      <Figure />
    </span>
  )

  if (label) {
    return (
      <span className="inline-flex items-center gap-1 rounded border px-1 align-middle text-[0.9em]">
        {drawing}
        <span>{label}</span>
      </span>
    )
  }

  return (
    <span role="img" aria-label={t('figure')} className="inline-flex">
      {drawing}
    </span>
  )
}
