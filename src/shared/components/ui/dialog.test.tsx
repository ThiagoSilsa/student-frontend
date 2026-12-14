import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

import { Dialog, DialogContent, DialogTitle } from './dialog'

/*
  O happy-dom não calcula layout, então o teste fixa a classe, e não a largura.
  Sem `grid-cols-1`, a coluna implícita do grid é `auto` e cresce até a largura
  mínima do conteúdo: no "Alterar atendente", um nome longo com `truncate`
  empurrava cartão, busca e botões ~10px para fora da borda direita.
*/
describe('DialogContent', () => {
  it('trava a coluna do grid na largura do diálogo', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Alterar atendente</DialogTitle>
        </DialogContent>
      </Dialog>,
    )

    expect(screen.getByRole('dialog').className).toContain('grid-cols-1')
  })
})
