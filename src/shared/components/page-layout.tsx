import type { ReactNode } from 'react'

export type PageLayoutProps = {
  children: ReactNode
  className?: string
  /**
   * Ocupa exatamente o que sobra do viewport, descontada a altura do chrome
   * (navbar do mobile + Faixa global). Para telas que rolam por dentro, onde
   * a janela não deve rolar.
   */
  fill?: boolean
}

/**
 * Layout padrão de página do CRM.
 * Aplica o container responsivo com padding e flex column.
 *
 * O piso é o que sobra do viewport depois do chrome: `--app-content-offset`
 * (navbar do mobile + Faixa global) é publicado pelo layout principal e vale
 * `0px` fora dele. Era `min-h-screen` — e o `100vh` do viewport grande anulava
 * a altura que a página pedia (`min-height` vence `height`), deixando a faixa
 * do modo demonstração cobrir o fim da lista no celular.
 *
 * O respiro de baixo cresce enquanto um botão flutuante está na tela
 * (`--app-floating-button-space`): rolada até o fim, a página termina acima
 * dele, e a paginação não fica por baixo. No modo de altura cheia ele fica nos
 * 40px: a tela não encolhe para abrir espaço, e o botão flutua por cima dela.
 *
 * @example
 * ```tsx
 * <PageLayout>
 *   <Header title="..." />
 *   ...
 * </PageLayout>
 * ```
 *
 * @example Tela que rola por dentro
 * ```tsx
 * <PageLayout fill>
 *   <Board />
 * </PageLayout>
 * ```
 *
 * @example Com classe extra
 * ```tsx
 * <PageLayout className="gap-6">
 *   ...
 * </PageLayout>
 * ```
 */
export function PageLayout({ children, className = '', fill = false }: PageLayoutProps) {
  return (
    <div
      data-slot="page-layout"
      className={`flex min-h-[calc(100dvh-var(--app-content-offset,0px))] w-full flex-col gap-6 px-4 pt-10 sm:px-6 lg:px-10 ${
        fill
          ? 'h-[calc(100dvh-var(--app-content-offset,0px))] pb-10'
          : 'pb-[max(2.5rem,calc(var(--app-floating-button-space,0px)+1rem))]'
      } ${className}`}
    >
      {children}
    </div>
  )
}
