/**
 * Diz se a pessoa pediu ao sistema menos movimento na tela.
 *
 * Fora do navegador, ou num que não responde à consulta, a resposta é não: a
 * animação é o padrão, e a preferência é o que a desliga.
 *
 * @returns `true` quando `prefers-reduced-motion` está em `reduce`.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
