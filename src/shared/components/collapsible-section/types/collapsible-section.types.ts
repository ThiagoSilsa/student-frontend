// React
import type { ElementType, ReactNode } from 'react'

/** Props da seção recolhível com resumo no cabeçalho. */
export type CollapsibleSectionProps = {
  /** O nome da seção, no cabeçalho; é o nome do botão. */
  title: ReactNode
  /**
   * Uma linha com o que a seção mostra, visível mesmo recolhida. Descreve o
   * botão (não entra no nome dele) e aparece inteira ao passar o mouse quando
   * a linha corta.
   */
  summary?: string
  /** Ícone ao lado do título. */
  icon?: ElementType
  /** Se abre quando a pessoa ainda não escolheu. Padrão: fechada. */
  defaultOpen?: boolean
  /**
   * Onde guardar no navegador se a pessoa deixou aberta ou fechada. Ausente,
   * a escolha vale só enquanto a tela está aberta.
   */
  storageKey?: string
  /**
   * Quando passa a verdadeiro, a seção abre e a tela rola até ela, uma vez:
   * é quem chegou por um link que aponta para ela. Abre sem gravar a escolha
   * — a preferência guardada continua sendo a que a pessoa fez.
   */
  reveal?: boolean
  /** O nível do título no documento. Padrão: `h3`. */
  headingLevel?: 2 | 3 | 4
  children: ReactNode
  className?: string
}

/** O que `usePersistedOpen` devolve. */
export type PersistedOpenState = {
  open: boolean
  setOpen: (open: boolean) => void
}
