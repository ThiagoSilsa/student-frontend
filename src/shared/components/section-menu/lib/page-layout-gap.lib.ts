/** O respiro de baixo do `PageLayout` sem a bolinha do chat interno (o piso de `2.5rem`). */
const PAGE_LAYOUT_DEFAULT_GAP_PX = 40

/**
 * O respiro de baixo do `PageLayout` em volta do elemento, em pixels. Com ele,
 * o menu de seções termina onde a página termina, e um conteúdo curto não
 * ganha rolagem só por causa do menu.
 *
 * É lido da página, e não copiado num número: o respiro cresce enquanto a
 * bolinha do chat interno está na tela (ver `PageLayout`). Fora de um
 * `PageLayout`, ou com respiro zero (o jsdom não calcula as classes), vale o
 * respiro padrão.
 *
 * @param element Um elemento dentro da página.
 * @returns O respiro de baixo da página, em pixels.
 */
export function pageLayoutBottomGap(element: HTMLElement): number {
  const layout = element.closest<HTMLElement>('[data-slot="page-layout"]')
  const padding = layout ? Number.parseFloat(getComputedStyle(layout).paddingBottom) : Number.NaN

  return padding > 0 ? padding : PAGE_LAYOUT_DEFAULT_GAP_PX
}
