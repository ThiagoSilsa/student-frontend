import type { ReactNode } from 'react'

/** Estado visual de uma etapa da cascata. */
export type CascadeSectionStatus = 'done' | 'current' | 'pending'

/** Variante visual do container da etapa. */
export type CascadeSectionVariant = 'card' | 'plain'

export interface CascadeAccordionSectionProps {
  /** Número do passo (1-based), exibido no badge até a etapa concluir. */
  index: number
  title: string
  /** Selo ao lado do título (ex.: um aviso da etapa já concluída). */
  titleBadge?: ReactNode
  /** Sub-linha fixa sob o título (hint da etapa). */
  description?: string
  /** Exibe um asterisco de obrigatório após o título. */
  required?: boolean
  /**
   * Resumo da resposta, exibido como sub-linha (truncada) apenas quando a etapa
   * está recolhida — útil para passos de preenchimento. Tem precedência sobre
   * `description` no estado recolhido.
   */
  collapsedSummary?: string
  status: CascadeSectionStatus
  isOpen: boolean
  onToggle: () => void
  /** `card` (padrão): container com borda; `plain`: inline, sem borda. */
  variant?: CascadeSectionVariant
  children: ReactNode
}

export interface CascadeAccordionProgressProps {
  /** Etapas concluídas. */
  done: number
  /** Total de etapas. */
  total: number
  /** Texto do contador (ex.: "2 de 3 concluídas"). */
  label: string
}
