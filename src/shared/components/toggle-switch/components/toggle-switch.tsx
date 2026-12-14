// Types
import type { ToggleSwitchProps } from '../types/toggle-switch.types'

/**
 * Componente generico de toggle liga/desliga (switch).
 *
 * Renderiza um botao com role="switch" no estilo macOS/material.
 * Nao possui estado interno — o estado e gerenciado pelo consumidor.
 *
 * @example
 * <ToggleSwitch
 *   checked={isActive}
 *   onCheckedChange={() => setIsActive((v) => !v)}
 * />
 *
 * @example
 * <ToggleSwitch
 *   checked={c.isActive}
 *   onCheckedChange={() => onToggleActive(c.id)}
 * />
 */
export function ToggleSwitch({ checked, onCheckedChange, disabled, ...rest }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        onCheckedChange()
      }}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-primary' : 'bg-input'
      }`}
      {...rest}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
}
