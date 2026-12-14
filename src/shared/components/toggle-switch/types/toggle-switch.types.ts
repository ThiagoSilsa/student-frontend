import type { ButtonHTMLAttributes } from 'react'

/** Props do componente ToggleSwitch. */
export type ToggleSwitchProps = {
  /** Estado atual (true = ligado/checked). */
  checked: boolean
  /** Callback chamado ao clicar no toggle. */
  onCheckedChange: () => void
  /** Desabilita a interacao. */
  disabled?: boolean
} & Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'id' | 'aria-label' | 'aria-describedby'>
