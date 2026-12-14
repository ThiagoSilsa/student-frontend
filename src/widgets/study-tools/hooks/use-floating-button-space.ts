// React
import { useLayoutEffect } from 'react'

// Shared hooks
import { useIsMobile } from '#/shared/hooks/use-mobile'

/** A variável do `:root` que o `PageLayout` lê para não ficar por baixo do botão. */
export const FLOATING_BUTTON_SPACE_VAR = '--app-floating-button-space'

/**
 * Margem mais o tamanho do botão: `right-4 size-12` no celular e
 * `md:right-6 md:size-14` no computador.
 */
export const FLOATING_BUTTON_SPACE = { small: '4rem', large: '5rem' } as const

/**
 * Publica no `:root` o espaço que o botão flutuante toma do canto de baixo,
 * enquanto ele está na tela, como o chat interno do CRM: rolada até o fim, a
 * página termina acima dele.
 */
export function useFloatingButtonSpace(): void {
  const isMobile = useIsMobile()

  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty(
      FLOATING_BUTTON_SPACE_VAR,
      isMobile ? FLOATING_BUTTON_SPACE.small : FLOATING_BUTTON_SPACE.large,
    )
    return () => {
      root.style.removeProperty(FLOATING_BUTTON_SPACE_VAR)
    }
  }, [isMobile])
}
