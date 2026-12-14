// React
import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

// Icons
import { Check, ChevronsUpDown } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '#/shared/components/ui/popover'

// Utils
import { cn } from '#/shared/lib/utils'
import { foldForComparison } from '#/shared/utils/normalize'

/** Uma opção escolhível: a pessoa lê o rótulo, o formulário guarda o id. */
export type SearchableSelectOption = {
  id: string
  label: string
}

export type SearchableSelectProps = {
  options: SearchableSelectOption[]
  /** Id escolhido; vazio é nenhum. */
  value: string
  onChange: (value: string) => void
  /**
   * Rótulo da entrada "nenhum", no topo da lista. Ausente, a lista não oferece
   * voltar ao vazio.
   */
  noneLabel?: string
  /** Texto do gatilho sem escolha, quando a lista não tem a entrada "nenhum". */
  placeholder?: string
  searchPlaceholder: string
  /** Texto da busca que não achou nada. */
  emptyLabel: string
  /**
   * Rótulo do valor que não está entre as opções, como a unidade desativada que
   * o registro ainda guarda. Sem ele, o gatilho mostra o próprio id: o que não
   * pode é parecer vazio, porque salvar sem mexer mantém o valor.
   */
  fallbackLabel?: string
  disabled?: boolean
  id?: string
  'aria-labelledby'?: string
  'aria-invalid'?: boolean
}

/**
 * Seleção de um item de uma lista longa, com busca sem acento.
 *
 * É o par de uma escolha só do `MultiSelect`: o mesmo gatilho e a mesma lista,
 * com a busca sempre à vista e a entrada "nenhum" no topo. Escolher fecha a
 * lista. A busca esconde a entrada "nenhum", que não tem nome para casar. As
 * setas andam entre a busca e as opções, e Enter na busca escolhe o primeiro
 * que ela achou.
 */
export function SearchableSelect({
  options,
  value,
  onChange,
  noneLabel,
  placeholder,
  searchPlaceholder,
  emptyLabel,
  fallbackLabel,
  disabled,
  id,
  'aria-labelledby': ariaLabelledBy,
  'aria-invalid': ariaInvalid,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const visible = useMemo(() => {
    const term = foldForComparison(search)
    if (!term) return options
    return options.filter((option) => foldForComparison(option.label).includes(term))
  }, [options, search])

  const selected = options.find((option) => option.id === value)
  const triggerLabel = value
    ? (selected?.label ?? fallbackLabel ?? value)
    : (noneLabel ?? placeholder ?? '')
  const showNone = noneLabel !== undefined && !foldForComparison(search)

  const choose = (next: string) => {
    onChange(next)
    setOpen(false)
    setSearch('')
  }

  // Teclado: a seta desce da busca para a lista e anda entre as opções; a seta
  // para cima na primeira volta à busca; Enter na busca escolhe o primeiro que
  // ela achou.
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const optionButtons = () =>
    Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      optionButtons()[0]?.focus()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const first = foldForComparison(search) ? visible[0] : undefined
      if (first) choose(first.id)
    }
  }

  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const buttons = optionButtons()
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next = index + (event.key === 'ArrowDown' ? 1 : -1)
    if (next < 0) searchRef.current?.focus()
    else buttons[Math.min(next, buttons.length - 1)]?.focus()
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        // Zera a busca ao fechar: reabrir com o filtro anterior faria a lista
        // parecer incompleta.
        if (!next) setSearch('')
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-haspopup="listbox"
          // O rótulo de fora e o próprio texto: o leitor de tela diz o campo e o valor.
          aria-labelledby={ariaLabelledBy && id ? `${ariaLabelledBy} ${id}` : ariaLabelledBy}
          aria-invalid={ariaInvalid}
          className="w-full justify-between gap-2 font-normal"
        >
          <span className={cn('truncate', !value && !noneLabel && 'text-muted-foreground')}>
            {triggerLabel}
          </span>
          <ChevronsUpDown className="text-muted-foreground h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <div className="border-b p-2">
          <Input
            ref={searchRef}
            autoFocus
            value={search}
            onKeyDown={handleSearchKeyDown}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            onChange={(event) => setSearch(event.target.value)}
            className="h-8"
          />
        </div>

        <div
          ref={listRef}
          role="listbox"
          aria-labelledby={ariaLabelledBy}
          onKeyDown={handleListKeyDown}
          className="max-h-64 overflow-y-auto p-1"
        >
          {showNone && (
            <SearchableSelectItem
              label={noneLabel}
              checked={value === ''}
              onSelect={() => choose('')}
            />
          )}

          {visible.map((option) => (
            <SearchableSelectItem
              key={option.id}
              label={option.label}
              checked={option.id === value}
              onSelect={() => choose(option.id)}
            />
          ))}

          {/* Só depois de buscar: a lista vazia sem busca não é busca que falhou. */}
          {visible.length === 0 && foldForComparison(search) && (
            <p className="text-muted-foreground p-3 text-center text-sm">{emptyLabel}</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

type SearchableSelectItemProps = {
  label: string
  checked: boolean
  onSelect: () => void
}

/** Uma linha da lista, com a marca na escolhida. */
function SearchableSelectItem({ label, checked, onSelect }: SearchableSelectItemProps) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={checked}
      onClick={onSelect}
      className={cn(
        'hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm',
        checked && 'bg-accent/50',
      )}
    >
      <Check className={cn('h-4 w-4 shrink-0', checked ? 'opacity-100' : 'opacity-0')} />
      <span className="truncate">{label}</span>
    </button>
  )
}
