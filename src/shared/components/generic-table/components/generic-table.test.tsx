import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { createPortal } from 'react-dom'

import { GenericTable } from './generic-table'

import type { ColumnDef } from '@tanstack/react-table'

type Row = { id: string; name: string }

const COLUMNS: ColumnDef<Row>[] = [
  { id: 'name', header: 'Nome', cell: ({ row }) => row.original.name },
]

function renderTable(contentClassName?: string) {
  render(
    <GenericTable<Row>
      data={[]}
      columns={COLUMNS}
      total={0}
      pageIndex={0}
      pageSize={10}
      onPageChange={vi.fn()}
      onPageSizeChange={vi.fn()}
      hidePagination
      emptyState={<p>Nada aqui</p>}
      contentClassName={contentClassName}
    />,
  )

  // O bloco entre a barra e a paginação, que envolve a tabela ou o vazio.
  const content = screen.getByText('Nada aqui').closest('.flex-1')

  if (!content) {
    throw new Error('o bloco da tabela não foi montado')
  }

  return content
}

/*
  Quem já dá o espaço em volta da tabela (a seção com `space-y`) tira o `py-6`
  do bloco, como faz com a `EntityList`. As outras telas não passam nada e
  ficam como estavam.
*/
describe('GenericTable contentClassName', () => {
  it('sem a prop, o bloco tem o espaço de sempre', () => {
    expect(renderTable().className).toContain('py-6')
  })

  it('a prop troca o espaço do bloco', () => {
    const content = renderTable('py-0')

    expect(content.className).toContain('py-0')
    expect(content.className).not.toContain('py-6')
  })
})

function renderContainer(tableContainerClassName?: string) {
  render(
    <GenericTable<Row>
      data={[{ id: '1', name: 'Volta às aulas' }]}
      columns={[
        ...COLUMNS,
        { id: 'actions', header: () => <span className="sr-only">Ações</span>, cell: () => null },
      ]}
      total={1}
      pageIndex={0}
      pageSize={10}
      onPageChange={vi.fn()}
      onPageSizeChange={vi.fn()}
      hidePagination
      tableContainerClassName={tableContainerClassName}
    />,
  )

  const container = screen.getByRole('table').parentElement

  if (!container) {
    throw new Error('o contêiner da tabela não foi montado')
  }

  return container
}

/*
  O rótulo `sr-only` de um cabeçalho é absoluto: só o contêiner que rola e é
  `relative` o corta. Sem isso, ele escapava e a página rolava na horizontal.
  O `tableContainerClassName` troca o `overflow-x-auto`, mas não o `relative`.
*/
describe('GenericTable contêiner da tabela', () => {
  it('sem a prop, o contêiner rola e prende o rótulo escondido', () => {
    const container = renderContainer()

    expect(container.className).toContain('relative')
    expect(container.className).toContain('overflow-x-auto')
  })

  it('a prop troca o overflow, e o contêiner segue relative', () => {
    const container = renderContainer('overflow-x-hidden')

    expect(container.className).toContain('relative')
    expect(container.className).toContain('overflow-x-hidden')
    expect(container.className).not.toContain('overflow-x-auto')
  })
})

/** Uma linha com o nome, um botão de ação e um texto aberto num portal. */
const ROW_COLUMNS: ColumnDef<Row>[] = [
  { id: 'name', header: 'Nome', cell: ({ row }) => <span>{row.original.name}</span> },
  {
    id: 'actions',
    header: 'Ações',
    cell: () => (
      <>
        <button type="button">Pausar</button>
        {createPortal(<p>Menu aberto</p>, document.body)}
      </>
    ),
  },
  {
    id: 'extra',
    header: 'Extra',
    meta: { hideBelowContainer: '3xl' },
    cell: () => 'detalhe',
  },
]

function renderRows(onRowClick: (row: Row) => void, rowAsButton?: boolean) {
  return render(
    <GenericTable<Row>
      data={[{ id: '1', name: 'Volta às aulas' }]}
      columns={ROW_COLUMNS}
      total={1}
      pageIndex={0}
      pageSize={10}
      onPageChange={vi.fn()}
      onPageSizeChange={vi.fn()}
      hidePagination
      onRowClick={onRowClick}
      getRowAriaLabel={(row) => row.name}
      rowAsButton={rowAsButton}
    />,
  )
}

/*
  O clique ou a tecla que começa num controle da linha fica com ele. Antes,
  cada coluna com botão precisava parar o evento à mão; sem isso, Enter em
  "Pausar" abria a linha, e a linha cancelava o clique do botão.
*/
describe('GenericTable linha clicável', () => {
  it('o clique no resto da linha abre a linha', () => {
    const onRowClick = vi.fn()
    renderRows(onRowClick)

    fireEvent.click(screen.getByText('Volta às aulas'))

    expect(onRowClick).toHaveBeenCalledWith({ id: '1', name: 'Volta às aulas' })
  })

  it('o clique num botão da linha não abre a linha', () => {
    const onRowClick = vi.fn()
    renderRows(onRowClick)

    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))

    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('Enter num botão da linha fica com o botão', () => {
    const onRowClick = vi.fn()
    renderRows(onRowClick)

    const pressed = fireEvent.keyDown(screen.getByRole('button', { name: 'Pausar' }), {
      key: 'Enter',
    })

    expect(onRowClick).not.toHaveBeenCalled()
    expect(pressed).toBe(true)
  })

  it('Enter na própria linha abre a linha', () => {
    const onRowClick = vi.fn()
    renderRows(onRowClick)

    fireEvent.keyDown(screen.getByRole('button', { name: 'Volta às aulas' }), { key: 'Enter' })

    expect(onRowClick).toHaveBeenCalledTimes(1)
  })

  // O React faz o evento do portal subir até a linha, mas ele não está nela.
  it('o clique num portal aberto da célula não abre a linha', () => {
    const onRowClick = vi.fn()
    renderRows(onRowClick)

    fireEvent.click(screen.getByText('Menu aberto'))

    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('com rowAsButton={false}, a linha abre pelo clique, mas não vira botão', () => {
    const onRowClick = vi.fn()
    renderRows(onRowClick, false)

    const row = screen.getByText('Volta às aulas').closest('tr')
    expect(row?.getAttribute('role')).toBeNull()
    expect(row?.getAttribute('tabindex')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Volta às aulas' })).toBeNull()

    fireEvent.click(screen.getByText('Volta às aulas'))
    expect(onRowClick).toHaveBeenCalledTimes(1)
  })
})

/*
  A tabela dentro de uma seção é bem mais estreita que a tela. A coluna com
  `hideBelowContainer` aparece pela largura da própria tabela, e o cabeçalho,
  as células e o `<col>` somem juntos.
*/
describe('GenericTable meta.fill', () => {
  // Sem `fill`, a coluna sem `size` recebe os 150 px padrão do TanStack.
  it('a coluna fill fica sem largura, e as outras com o size', () => {
    const { container } = render(
      <GenericTable<Row>
        data={[{ id: '1', name: 'Volta às aulas' }]}
        columns={[
          { id: 'name', header: 'Nome', meta: { fill: true }, cell: () => 'nome' },
          { id: 'other', header: 'Outra', cell: () => 'outra' },
          { id: 'fixed', header: 'Fixa', size: 96, cell: () => 'fixa' },
        ]}
        total={1}
        pageIndex={0}
        pageSize={10}
        onPageChange={vi.fn()}
        onPageSizeChange={vi.fn()}
        hidePagination
      />,
    )

    const widths = [...container.querySelectorAll('col')].map((col) => col.style.width)
    expect(widths).toEqual(['', '150px', '96px'])
    expect(screen.getByRole('columnheader', { name: 'Nome' }).style.width).toBe('')
    expect(screen.getByText('nome').closest('td')?.style.width).toBe('')
  })
})

describe('GenericTable hideBelowContainer', () => {
  it('esconde a coluna pela largura da tabela, no cabeçalho, na célula e no <col>', () => {
    const { container } = renderRows(vi.fn())

    const header = screen.getByRole('columnheader', { name: 'Extra' })
    const cell = screen.getByText('detalhe').closest('td')
    const col = container.querySelectorAll('col')[2]

    expect(header.className).toContain('hidden @3xl/generic-table:table-cell')
    expect(cell?.className).toContain('hidden @3xl/generic-table:table-cell')
    expect(col.className).toContain('hidden @3xl/generic-table:table-column')
    expect(container.querySelector('.\\@container\\/generic-table')).not.toBeNull()
  })
})
