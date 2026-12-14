import type { ReactNode } from 'react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/shared/components/ui/select'

import { cn } from '#/shared/lib/utils'
import { SINGLE_CHOICE_CLASSES, isSingleChoice } from '#/shared/lib/single-choice.lib'

export type SelectFilterOption = {
  id: string
  name: string
  /** Cor da opção (`#RRGGBB`), mostrada como bolinha antes do nome. Ausente, sem bolinha. */
  color?: string | null
}

export type SelectFilterProps = {
  value?: string
  onValueChange: (value: string | undefined) => void
  options: SelectFilterOption[]
  placeholder?: string
  allLabel?: string
  className?: string
  icon?: ReactNode
  hideAllOption?: boolean
  /**
   * `false` quando uma opção só ainda recorta: as opções não cobrem todas as
   * linhas, e "todas" é mais do que a opção única — ver `single-choice.lib`.
   */
  lockSingleOption?: boolean
  /**
   * Nome acessível do controle. O gatilho mostra o valor escolhido, e sem isto
   * o leitor de tela não diz o que ele filtra.
   */
  ariaLabel?: string
  /**
   * Campo desligado até outra escolha liberá-lo (a etapa espera a pipeline). O
   * gatilho mostra o `placeholder`, que diz o que falta.
   */
  disabled?: boolean
}

/**
 * Filtro genérico em formato de Select.
 * Exibe um Select com lista de opções e um item "Todas" no topo.
 * Aceita um ícone opcional à esquerda do trigger.
 *
 * Com uma opção só o controle trava nela, a menos que `lockSingleOption` seja
 * `false` — ver `single-choice.lib`. O item "Todas" não muda esse cálculo: com
 * um item, "todas" é aquele item.
 */
export function SelectFilter({
  value = '',
  onValueChange,
  options,
  placeholder = 'Selecione',
  allLabel = 'Todas',
  className,
  icon,
  hideAllOption = false,
  lockSingleOption = true,
  ariaLabel,
  disabled = false,
}: SelectFilterProps) {
  const locked = lockSingleOption && isSingleChoice(options.length)

  return (
    <Select
      value={value}
      disabled={locked || disabled}
      onValueChange={(v) => onValueChange(hideAllOption ? v : v === 'all' ? undefined : v)}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className={cn(locked && SINGLE_CHOICE_CLASSES, className)}
      >
        {icon && <span className="mr-1 flex shrink-0">{icon}</span>}
        <span className="min-w-0 flex-1 truncate text-left">
          {/*
            Travado, o nome da única opção é escrito direto: `SelectValue` leria
            o `value`, que pode estar vazio, e o campo mostraria o texto de
            espera no lugar do recorte em vigor.
          */}
          {locked ? (options[0]?.name ?? placeholder) : <SelectValue placeholder={placeholder} />}
        </span>
      </SelectTrigger>
      <SelectContent position="popper">
        {!hideAllOption && <SelectItem value="all">{allLabel}</SelectItem>}
        {options.map((option) => (
          <SelectItem key={option.id} value={option.id}>
            {option.color && (
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: option.color }}
              />
            )}
            {option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
