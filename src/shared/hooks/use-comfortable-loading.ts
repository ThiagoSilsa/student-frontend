// React
import { useEffect, useState } from 'react'

/**
 * Tempo mínimo (ms) que um esqueleto de carregamento fica visível.
 *
 * Abaixo disso ele aparece e some dentro de um quadro, e a tela dá dois
 * solavancos seguidos — vazio, esqueleto, conteúdo. O que se lê não é
 * "carregou rápido", e sim "alguma coisa falhou e voltou".
 */
export const COMFORTABLE_LOADING_MS = 600

/**
 * Suaviza um sinal de carregamento, segurando-o por um tempo mínimo.
 *
 * Recebe o `loading` cru e devolve o `loading` que a tela deve usar. Quem chama
 * não guarda estado nem mexe em relógio:
 *
 * ```tsx
 * <GenericTable loading={useComfortableLoading(query.isPending)} ... />
 * ```
 *
 * A contagem começa quando o esqueleto **aparece**, e não quando os dados
 * chegam: carregamento mais longo que o piso não ganha tempo nenhum, e quem
 * nunca precisou de esqueleto não espera nada.
 *
 * Vale para `isPending`, e **não** para `isFetching`: o hook não distingue
 * primeira carga de revalidação, ele suaviza o que recebe. Aplicado a um sinal
 * que acende a cada revalidação, transformaria toda atualização de fundo em
 * meio segundo de esqueleto — pior do que o problema que resolve.
 *
 * @param loading Se há carregamento em andamento, sem nada para mostrar.
 * @param minMs Piso de visibilidade, em milissegundos.
 * @returns O carregamento a exibir, já com o piso aplicado.
 */
export function useComfortableLoading(loading: boolean, minMs = COMFORTABLE_LOADING_MS): boolean {
  const [visibleSince, setVisibleSince] = useState<number | null>(null)

  /*
    Estado ajustado durante a renderização, e não num efeito: o esqueleto
    precisa aparecer na mesma renderização em que `loading` vira verdadeiro,
    senão sobra um quadro sem ele — justamente o piscar que queremos evitar.
  */
  if (loading && visibleSince === null) {
    setVisibleSince(Date.now())
  }

  useEffect(() => {
    // Enquanto carrega, o piso nem entra na conta: quem manda é o `loading`.
    if (loading || visibleSince === null) return

    const remaining = visibleSince + minMs - Date.now()

    if (remaining <= 0) {
      setVisibleSince(null)
      return
    }

    const timer = window.setTimeout(() => setVisibleSince(null), remaining)
    return () => window.clearTimeout(timer)
  }, [loading, visibleSince, minMs])

  return loading || visibleSince !== null
}
