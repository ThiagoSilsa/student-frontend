/**
 * Se esta é a primeira carga de uma aba aberta por outra aba do CRM, pelos
 * links internos com `rel="opener"`. Essa aba nasce com uma cópia do
 * `sessionStorage` de quem a abriu, e só o login deve ficar: o que a outra aba
 * lembrava, como os filtros do Pipeline, é da outra aba. A recarga e o voltar
 * do navegador não contam, para a aba nova não esquecer o que ela mesma
 * guardou.
 *
 * @returns `true` na primeira carga de uma aba aberta por outra.
 */
export function isFirstLoadOfOpenedTab(): boolean {
  try {
    if (!window.opener) return false

    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    return navigation?.type === 'navigate'
  } catch {
    return false
  }
}

/**
 * Corta a ligação da aba com quem a abriu. Com ela, um site que a pessoa abrisse
 * depois nesta aba poderia trocar a página da aba de origem (por um login falso,
 * por exemplo). O login já foi copiado na abertura, e nada no CRM usa o
 * `opener` depois dela. Cortada a ligação, as próximas cargas desta aba deixam
 * de contar como primeira.
 */
export function detachFromOpener(): void {
  try {
    window.opener = null
  } catch {
    // Sem como cortar, a aba segue como o navegador a abriu.
  }
}
