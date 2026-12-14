import { useState } from 'react'

/**
 * Estado de uma cascata (accordion): mantém **uma etapa aberta por vez**.
 * `toggle` fecha a etapa aberta ou abre a clicada. Etapas concluídas continuam
 * clicáveis — nada fica trancado, a edição/configuração é revisitada.
 *
 * @param initial - Etapa aberta inicialmente (null = todas fechadas).
 */
export function useCascadeAccordion<TId extends string>(initial: TId | null = null) {
  const [openSection, setOpenSection] = useState<TId | null>(initial)

  const toggle = (id: TId) => setOpenSection((prev) => (prev === id ? null : id))

  return { openSection, setOpenSection, toggle }
}
