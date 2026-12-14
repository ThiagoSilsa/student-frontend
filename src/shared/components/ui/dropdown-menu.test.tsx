// Testing Library
import { fireEvent, render, screen } from '@testing-library/react'

// Testing
import { describe, expect, it } from 'vitest'

// Components
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu'

/** Menu não modal aberto dentro de um modal, como o seletor de ícone do canal. */
function MenuInsideDialog() {
  return (
    <Dialog open>
      <DialogContent>
        <DialogTitle>Novo canal</DialogTitle>
        <DialogDescription>Aparência</DialogDescription>
        <DropdownMenu modal={false} open>
          <DropdownMenuTrigger>Ícone</DropdownMenuTrigger>
          <DropdownMenuContent data-testid="menu">
            <DropdownMenuItem>Estrela</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Dá ao menu as medidas de quem tem mais ícones do que cabe.
 *
 * O jsdom não calcula layout, e sem isso o menu nunca teria para onde rolar.
 */
function makeMenuOverflow(scrollTop: number) {
  const menu = screen.getByTestId('menu')

  menu.style.overflowY = 'auto'
  Object.defineProperty(menu, 'scrollHeight', { value: 500 })
  Object.defineProperty(menu, 'clientHeight', { value: 100 })
  menu.scrollTop = scrollTop
}

// O menu com `modal={false}` é desenhado no `body`, fora do modal, e o modal
// cancela a roda em tudo o que não é dele: o seletor de ícone do canal e os
// menus do editor de etapas não rolavam com a roda do mouse.
describe('DropdownMenuContent não modal dentro de um modal', () => {
  it('a roda do mouse sobre o menu que rola não é cancelada', () => {
    render(<MenuInsideDialog />)
    makeMenuOverflow(200)

    expect(fireEvent.wheel(screen.getByText('Estrela'), { deltaY: 100 })).toBe(true)
  })

  it('no fim do menu, o modal volta a cancelar, e a tela de trás não rola', () => {
    render(<MenuInsideDialog />)
    makeMenuOverflow(400)

    expect(fireEvent.wheel(screen.getByText('Estrela'), { deltaY: 100 })).toBe(false)
  })
})
