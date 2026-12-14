import type { ComponentType, ElementType } from 'react'

/** Uma ferramenta do menu do botão flutuante (ADR 0003, decisão 1). */
export interface StudyTool {
  id: string
  icon: ElementType
  /** O painel da ferramenta, que vem da feature dela. */
  Panel: ComponentType
}
