// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Check, Copy } from 'lucide-react'

// Shared components
import { Button } from '#/shared/components/ui/button'

// Hooks
import { useCopyFeedback } from '../hooks/use-copy-feedback'

// Types
import type { CopyButtonProps } from '../types/copy-button.types'

/**
 * Botão de ícone que copia um texto, no padrão das Configurações (Google,
 * Instagram): toast de copiado ou de falha, e o ✓ no lugar do ícone por 2 s.
 * A cópia e o aviso são do `useCopyFeedback`.
 *
 * @param value O texto copiado.
 * @param label Nome do botão.
 */
export function CopyButton({
  value,
  label,
  disabled = false,
  variant = 'outline',
  size = 'icon',
  className,
}: CopyButtonProps) {
  const { t } = useTranslation('common')
  const { copied, copy } = useCopyFeedback(value)
  const name = copied ? t('copy.done-short') : label

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      disabled={disabled}
      onClick={() => void copy()}
      aria-label={name}
      title={name}
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
    </Button>
  )
}
