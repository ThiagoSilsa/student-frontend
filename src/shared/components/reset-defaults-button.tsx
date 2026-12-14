// Icons
import { RotateCcw } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Types
import type { ResetDefaultsButtonProps } from '#/shared/types/reset-defaults-button.types'

/**
 * O botão "Padrão" dos cabeçalhos de seção: o do `SectionCard` (`onReset`) e o
 * das ações do `SettingsGroup`. Um desenho só, para as páginas vizinhas não
 * ficarem com botões diferentes.
 */
export function ResetDefaultsButton({ onClick, label }: ResetDefaultsButtonProps) {
  return (
    <Button type="button" size="sm" variant="ghost" onClick={onClick} className="h-7 gap-1 text-xs">
      <RotateCcw className="h-3 w-3" />
      <span>{label}</span>
    </Button>
  )
}
