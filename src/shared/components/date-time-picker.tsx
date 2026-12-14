// React
import { useCallback, useEffect, useId, useState } from 'react'

// External libraries
import { CalendarIcon } from 'lucide-react'

// Shared components
import { Button } from '#/shared/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '#/shared/components/ui/popover'
import { Calendar } from '#/shared/components/ui/calendar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/shared/components/ui/select'

// Lib
import { cn } from '#/shared/lib/utils'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DateTimePickerProps {
  /** Data selecionada (undefined quando nenhuma). */
  value: Date | undefined
  /** Chamado quando o usuário escolhe uma data ou limpa a seleção. */
  onChange: (date: Date | undefined) => void
  /**
   * Placeholder exibido quando nenhuma data foi selecionada.
   * @default "Select date and time"
   */
  placeholder?: string
  /**
   * Label para o campo de data (acessibilidade).
   * @default "Date"
   */
  dateLabel?: string
  /**
   * Label para o campo de hora (acessibilidade).
   * @default "Hour"
   */
  hourLabel?: string
  /**
   * Label para o campo de minuto (acessibilidade).
   * @default "Minute"
   */
  minuteLabel?: string
  /**
   * Texto do botão de aplicar.
   * @default "Apply"
   */
  applyLabel?: string
  /**
   * Texto do botão de cancelar.
   * @default "Cancel"
   */
  cancelLabel?: string
  /**
   * De quantos em quantos minutos a lista de minutos anda. O 1 deixa escolher
   * qualquer minuto, como a restauração do backup pede.
   * @default 5
   */
  minuteStep?: number
  /** Os dias que o calendário não deixa escolher. */
  isDateDisabled?: (date: Date) => boolean
  /**
   * O texto do botão com a data escolhida, no idioma de quem chama.
   * @default "31/07/2026 às 14:30"
   */
  formatValue?: (date: Date) => string
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const HOURS = Array.from({ length: 24 }, (_, i) => i)

/** Os minutos da lista, de `step` em `step`. */
function minutesOf(step: number): number[] {
  return Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)
}

/**
 * Formata a data no idioma da interface (regras de acesso e contas, §7.3):
 * 31/07/2026. Lê o `lang` da página, que o `LanguageProvider` mantém, e não o
 * idioma do navegador.
 */
function formatDate(date: Date): string {
  const locale = document.documentElement.lang || 'pt-BR'
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

/** Formata hora:minuto com dois dígitos: 14:30 */
function formatTime(date: Date): string {
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

/** Cria um novo Date com a data base e hora/minuto atualizados, preservando o fuso local. */
function setTime(date: Date, hours: number, minutes: number): Date {
  const next = new Date(date)
  next.setHours(hours, minutes, 0, 0)
  return next
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Seletor de data e horário com Popover + Calendar + Selects.
 *
 * Componente genérico, sem dependência de i18n externa — todos os textos são
 * configuráveis via props.
 */
export function DateTimePicker({
  value,
  onChange,
  placeholder = 'Select date and time',
  dateLabel = 'Date',
  hourLabel = 'Hour',
  minuteLabel = 'Minute',
  applyLabel = 'Apply',
  cancelLabel = 'Cancel',
  minuteStep = 5,
  isDateDisabled,
  formatValue,
}: DateTimePickerProps) {
  const id = useId()
  const minutes = minutesOf(minuteStep)
  const [open, setOpen] = useState(false)

  // Estado temporário dentro do Popover
  const [tempDate, setTempDate] = useState<Date>(value ?? new Date())
  const [tempHour, setTempHour] = useState(value?.getHours() ?? 12)
  const [tempMinute, setTempMinute] = useState(value?.getMinutes() ?? 0)

  // Sincroniza o temporário sempre que o Popover abre e o value externo mudou
  useEffect(() => {
    if (open) {
      setTempDate(value ?? new Date())
      setTempHour(value?.getHours() ?? 12)
      setTempMinute(value?.getMinutes() ?? 0)
    }
  }, [open, value])

  const handleApply = useCallback(() => {
    onChange(setTime(tempDate, tempHour, tempMinute))
    setOpen(false)
  }, [onChange, tempDate, tempHour, tempMinute])

  const handleCancel = useCallback(() => {
    setOpen(false)
  }, [])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-start gap-2 text-left font-normal',
            !value && 'text-muted-foreground',
          )}
        >
          <CalendarIcon className="h-4 w-4 shrink-0" />
          {value
            ? (formatValue?.(value) ?? `${formatDate(value)} às ${formatTime(value)}`)
            : placeholder}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-4" align="start">
        <div className="space-y-4">
          {/* Calendário */}
          <div role="group" aria-label={dateLabel}>
            <Calendar
              mode="single"
              selected={tempDate}
              onSelect={(day) => day && setTempDate(day)}
              disabled={isDateDisabled}
            />
          </div>

          {/* Hora e minuto */}
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label
                htmlFor={`${id}-hour`}
                className="text-muted-foreground block text-xs font-medium"
              >
                {hourLabel}
              </label>
              <Select value={String(tempHour)} onValueChange={(h) => setTempHour(Number(h))}>
                <SelectTrigger id={`${id}-hour`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {HOURS.map((hour) => (
                    <SelectItem key={hour} value={String(hour)}>
                      {hour.toString().padStart(2, '0')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <span className="text-muted-foreground pb-2 text-sm">:</span>

            <div className="flex-1 space-y-1">
              <label
                htmlFor={`${id}-minute`}
                className="text-muted-foreground block text-xs font-medium"
              >
                {minuteLabel}
              </label>
              <Select value={String(tempMinute)} onValueChange={(m) => setTempMinute(Number(m))}>
                <SelectTrigger id={`${id}-minute`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {minutes.map((minute) => (
                    <SelectItem key={minute} value={String(minute)}>
                      {minute.toString().padStart(2, '0')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Ações */}
          <div className="flex justify-between gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={handleCancel}>
              {cancelLabel}
            </Button>
            <Button type="button" size="sm" onClick={handleApply}>
              {applyLabel}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
