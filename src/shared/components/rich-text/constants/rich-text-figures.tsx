// React
import type { ComponentType } from 'react'

/*
  As figuras que o conteúdo marca com `[[fig:nome]]` (regras de Questões,
  §5.2). Vêm do simulador antigo (`figuras.js`): só as que a amostra usa. Uma
  figura nova entra aqui com o mesmo nome do conteúdo.
*/

/** Tecla Windows: o quadrado cheio com a janela de quatro vidros. */
function WindowsKeyFigure() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-full">
      <rect x="0.5" y="0.5" width="23" height="23" rx="3" className="fill-current" />
      <path
        d="M5 5.6 11 4.8v6.6H5zM12.2 4.6 19 3.7v7.7h-6.8zM5 12.6h6v6.6l-6-.8zM12.2 12.6H19v7.7l-6.8-.9z"
        className="fill-card"
      />
    </svg>
  )
}

/** O contorno da estrela das duas figuras de estrela. */
const STAR_PATH = 'm12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'

/** Estrela vazada (o "Favoritos" do navegador sem a página salva). */
function HollowStarFigure() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-full fill-none stroke-current"
      strokeWidth={1.6}
      strokeLinejoin="round"
    >
      <path d={STAR_PATH} />
    </svg>
  )
}

/** Estrela preenchida (a página já está nos Favoritos). */
function FilledStarFigure() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-full fill-blue-600 stroke-blue-600"
      strokeWidth={1.6}
      strokeLinejoin="round"
    >
      <path d={STAR_PATH} />
    </svg>
  )
}

/** Nome da figura no conteúdo → desenho. */
export const RICH_TEXT_FIGURES: Readonly<Record<string, ComponentType>> = {
  'tecla-windows': WindowsKeyFigure,
  'estrela-vazada': HollowStarFigure,
  'estrela-preenchida': FilledStarFigure,
}
