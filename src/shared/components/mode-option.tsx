// Components
import { Label } from '#/shared/components/ui/label'
import { RadioGroupItem } from '#/shared/components/ui/radio-group'

// Types
import type { ReactNode } from 'react'

/** Propriedades de um modelo numa escolha com miniatura (ex.: lista ou formulário). */
export type ModeOptionProps = {
  /** Id do botão de escolha, que o rótulo aponta. */
  id: string
  value: string
  selected: boolean
  label: string
  description: string
  thumbnail: ReactNode
  /** Selo ao lado do nome, como o "Padrão" do modo de fábrica. */
  badge?: ReactNode
}

/**
 * Um modelo de uma escolha, com a miniatura e o botão de escolha. Vai dentro de
 * um `RadioGroup`, que guarda o valor escolhido.
 */
export function ModeOption({
  id,
  value,
  selected,
  label,
  description,
  thumbnail,
  badge,
}: ModeOptionProps) {
  return (
    <Label
      htmlFor={id}
      className={`flex cursor-pointer flex-col items-stretch gap-2 rounded-lg border p-2.5 font-normal transition-colors ${
        selected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
      }`}
    >
      <div className="bg-muted/60 flex h-28 items-center justify-center rounded-md p-2">
        {thumbnail}
      </div>
      <div className="flex items-start gap-2">
        <RadioGroupItem id={id} value={value} className="mt-0.5" />
        <div className="space-y-0.5">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            {label}
            {badge}
          </span>
          <p className="text-muted-foreground text-xs">{description}</p>
        </div>
      </div>
    </Label>
  )
}
