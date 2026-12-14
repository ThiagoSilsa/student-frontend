// Testing Library
import { fireEvent, render, screen } from '@testing-library/react'

// Testing
import { describe, expect, it, vi } from 'vitest'

// Components
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

/** Popover aberto dentro de um modal, como a lista de valores do recorte de público. */
function PopoverInsideDialog({ onWheel }: { onWheel?: () => void }) {
  return (
    <Dialog open>
      <DialogContent>
        <DialogTitle>Nova campanha</DialogTitle>
        <DialogDescription>Recorte de público</DialogDescription>
        <Popover open>
          <PopoverTrigger>Valores</PopoverTrigger>
          <PopoverContent onWheel={onWheel}>
            <div data-testid="list">
              <p>Pré-escola</p>
            </div>
          </PopoverContent>
        </Popover>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Dá à lista as medidas de quem tem mais itens do que cabe.
 *
 * O jsdom não calcula layout, e sem isso a lista nunca teria para onde rolar.
 */
function makeListOverflow(scrollTop: number) {
  const list = screen.getByTestId('list')

  list.style.overflowY = 'auto'
  Object.defineProperty(list, 'scrollHeight', { value: 500 })
  Object.defineProperty(list, 'clientHeight', { value: 100 })
  list.scrollTop = scrollTop
}

/**
 * Arrasta o dedo sobre o elemento e diz se o arrasto chegou ao `document`.
 *
 * É lá que a trava do modal ouve o toque. O jsdom não reproduz o cancelamento
 * do toque pela trava, então o teste olha se o evento chega a ela.
 */
function dragReachesDocument(element: Element, fromY: number, toY: number) {
  let reached = false
  const listener = () => {
    reached = true
  }

  document.addEventListener('touchmove', listener)
  // `changedTouches` também: a trava do modal lê o toque de lá, e sem ele o
  // ouvinte dela quebra no jsdom.
  const touchAt = (clientY: number) => {
    const touch = { clientX: 0, clientY }

    return { touches: [touch], changedTouches: [touch] }
  }

  fireEvent.touchStart(element, touchAt(fromY))
  fireEvent.touchMove(element, touchAt(toY))
  document.removeEventListener('touchmove', listener)

  return reached
}

// O popover é desenhado no `body`, fora do modal, e o modal cancela a roda e o
// toque em tudo o que não é dele: a lista de itens de interesse do recorte de
// público não rolava com a roda do mouse.
describe('PopoverContent dentro de um modal', () => {
  it('a roda do mouse sobre a lista que rola não é cancelada', () => {
    render(<PopoverInsideDialog />)
    makeListOverflow(200)

    expect(fireEvent.wheel(screen.getByText('Pré-escola'), { deltaY: 100 })).toBe(true)
  })

  it('o dedo que arrasta a lista que rola não chega à trava do modal', () => {
    render(<PopoverInsideDialog />)
    makeListOverflow(200)

    expect(dragReachesDocument(screen.getByText('Pré-escola'), 100, 50)).toBe(false)
  })

  it('no fim da lista, o modal volta a cancelar, e a tela de trás não rola', () => {
    render(<PopoverInsideDialog />)
    makeListOverflow(400)

    expect(fireEvent.wheel(screen.getByText('Pré-escola'), { deltaY: 100 })).toBe(false)
    expect(dragReachesDocument(screen.getByText('Pré-escola'), 100, 50)).toBe(true)
  })

  it('fora do popover, o modal continua travando a rolagem', () => {
    // Prova de que a trava está ligada no teste: sem ela, os de cima
    // passariam sem dizer nada.
    render(<PopoverInsideDialog />)

    expect(fireEvent.wheel(document.body, { deltaY: 100 })).toBe(false)
  })

  it('a roda ainda chega ao `onWheel` de quem usa o popover', () => {
    const onWheel = vi.fn()

    render(<PopoverInsideDialog onWheel={onWheel} />)
    makeListOverflow(200)
    fireEvent.wheel(screen.getByText('Pré-escola'), { deltaY: 100 })

    expect(onWheel).toHaveBeenCalledOnce()
  })
})
