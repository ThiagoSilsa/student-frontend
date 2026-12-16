// React
import { useState } from 'react'

/**
 * O instante em que os filtros foram aplicados (regras de Questões, §3.3):
 * muda só quando a chave muda (outro filtro, outro curso) ou a página volta a
 * abrir. É ele que deixa a lista estável enquanto o aluno resolve.
 *
 * @param key - O que identifica o recorte: o curso e os filtros.
 * @returns O instante, em ISO.
 */
export function useFilterInstant(key: string): string {
  const [instant, setInstant] = useState(() => ({ key, at: new Date().toISOString() }))
  if (instant.key === key) return instant.at
  // Estado derivado da chave: o React refaz a renderização com o valor novo.
  const next = { key, at: new Date().toISOString() }
  setInstant(next)
  return next.at
}
