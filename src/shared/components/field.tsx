import type { ReactNode } from 'react'

// Components
import { Tooltip, TooltipContent, TooltipTrigger } from '#/shared/components/ui/tooltip'

export type InfoFieldProps = {
  icon?: ReactNode
  label: string
  value: string
  valueClassName?: string
  tooltip?: ReactNode
}

/**
 * Campo de grid exibindo label e valor com ícone.
 * Usado em modais de detalhe para exibir dados estruturados.
 */
export function InfoField({ icon, label, value, valueClassName, tooltip }: InfoFieldProps) {
  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
        {label}
      </p>
      <p className="flex items-center gap-1.5 text-sm font-medium">
        {icon && <span className="text-muted-foreground shrink-0">{icon}</span>}
        {tooltip ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className={`cursor-help truncate ${valueClassName ?? ''}`}>{value}</span>
            </TooltipTrigger>
            <TooltipContent>{tooltip}</TooltipContent>
          </Tooltip>
        ) : (
          <span className={`truncate ${valueClassName ?? ''}`}>{value}</span>
        )}
      </p>
    </div>
  )
}
