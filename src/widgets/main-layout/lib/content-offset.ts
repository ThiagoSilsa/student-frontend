/**
 * Altura da navbar do mobile.
 *
 * É o `h-14` da `MobileNavbar` — o mesmo `pt-14` que o `<main>` reserva. Mora
 * aqui para que a conta da altura do chrome não repita o número.
 */
export const MOBILE_NAVBAR_HEIGHT = '3.5rem'

export interface ContentOffsetInput {
  /** Se a viewport está abaixo do breakpoint do mobile (navbar presente). */
  isMobile: boolean
  /** Altura medida da Faixa global; `null` quando não há sessão demo. */
  bannerHeightPx: number | null
}

/**
 * Altura do chrome que o conteúdo deve descontar do viewport.
 *
 * É o valor que o layout publica em `--app-content-offset`: a navbar (só no
 * mobile) somada à Faixa global (sempre que a sessão é demo). A navbar do
 * desktop não existe, então lá só a faixa entra na conta; sem faixa, o
 * resultado é `0px` — o desktop de uma sessão real fica idêntico ao de hoje.
 *
 * Altura ausente, zero ou inválida conta como ausência de faixa: a faixa não
 * existe na sessão real e uma medição que ainda não aconteceu não pode virar
 * altura.
 *
 * @param input Se a viewport é mobile e a altura medida da faixa.
 * @returns Um comprimento CSS (`0px`, `3.5rem`, `36px` ou `calc(...)`).
 */
export function buildContentOffset({ isMobile, bannerHeightPx }: ContentOffsetInput): string {
  const hasBanner = bannerHeightPx !== null && Number.isFinite(bannerHeightPx) && bannerHeightPx > 0

  const parts: string[] = []

  if (isMobile) parts.push(MOBILE_NAVBAR_HEIGHT)
  if (hasBanner) parts.push(`${bannerHeightPx}px`)

  if (parts.length === 0) return '0px'
  if (parts.length === 1) return parts[0]

  return `calc(${parts.join(' + ')})`
}
