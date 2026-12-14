// React
import { useEffect } from 'react'

// Router
import { useElementScrollRestoration } from '@tanstack/react-router'

// Utils
import { prefersReducedMotion } from '#/shared/utils/prefers-reduced-motion'

/** Depois disso, restaurar deixa de ajudar e vira solavanco. */
const GIVE_UP_MS = 4000

/**
 * Como rolar até a posição guardada.
 *
 * Suave por padrão: o salto instantâneo chega junto com o conteúdo aparecendo,
 * e quem olha não entende se a página pulou ou se carregou torta. A animação
 * mostra o caminho.
 *
 * Quem pediu menos movimento no sistema recebe o salto — a preferência existe
 * para quem sente enjoo com animação de rolagem, e ignorá-la aqui seria
 * justamente no gesto mais longo da tela.
 *
 * @returns O comportamento a passar ao `scrollTo`.
 */
function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

/**
 * Termina a restauração de rolagem que o roteador começa cedo demais.
 *
 * O roteador guarda a posição e a reaplica em `onRendered` — no instante em que
 * a rota renderiza, que num recarregamento é **antes** de a página ter altura:
 * o conteúdo vem de consulta, e até o `AuthGuard` resolver não há nada montado.
 * `scrollTo(0, 3000)` numa página de uma tela é limitado a zero, e a posição se
 * perde sem erro nenhum.
 *
 * Este componente relê a posição guardada e a reaplica **quando a página
 * finalmente cresce**. Observa o documento em vez de esperar um tempo fixo,
 * porque o que decide não é o relógio e sim a altura ter chegado.
 *
 * Desiste em três situações, todas em que insistir seria pior:
 *
 * - a pessoa rolou por conta própria — puxá-la de volta é o defeito, não o
 *   conserto;
 * - a altura chegou e a posição foi aplicada;
 * - passou tempo demais e a página nunca cresceu.
 *
 * Monta uma vez, no layout. Não desenha nada.
 */
export function ScrollRestorationSettler() {
  const entry = useElementScrollRestoration({ getElement: () => window })
  const targetY = entry?.scrollY ?? 0

  useEffect(() => {
    // Sem posição guardada não há o que terminar, e o topo já é onde se está.
    if (targetY <= 0) return

    let done = false

    const finish = () => {
      if (done) return
      done = true

      observer.disconnect()
      clearTimeout(timer)

      for (const event of USER_SCROLL_EVENTS) {
        window.removeEventListener(event, giveUp)
      }
    }

    /*
      Só gestos da pessoa cancelam, e não o evento `scroll`: o `scrollTo` daqui
      também dispara `scroll` — e, sendo suave, dispara muitos —, e ouvi-lo
      faria a restauração cancelar a si mesma no primeiro quadro.

      Interromper a animação já em curso é com o navegador, que para a rolagem
      suave ao primeiro gesto sozinho.
    */
    const giveUp = () => finish()

    const attempt = () => {
      if (done) return

      const reachable = document.documentElement.scrollHeight - window.innerHeight

      if (reachable < targetY) return

      window.scrollTo({ top: targetY, behavior: scrollBehavior() })
      finish()
    }

    const observer = new ResizeObserver(attempt)
    const timer = setTimeout(finish, GIVE_UP_MS)

    for (const event of USER_SCROLL_EVENTS) {
      window.addEventListener(event, giveUp, { passive: true, once: true })
    }

    observer.observe(document.documentElement)

    // Uma tentativa imediata: a página pode já estar alta, e aí não há por que
    // esperar a próxima medição.
    attempt()

    return finish
  }, [targetY])

  return null
}

/** Gestos que significam "eu assumo daqui". */
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown'] as const
