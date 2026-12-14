import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

// Components
import { GenericTable } from './generic-table'

// Types
import type { ColumnDef } from '@tanstack/react-table'

type Row = { name: string; waiting: number }

const columns: ColumnDef<Row>[] = [
  { id: 'name', header: 'Fila', cell: ({ row }) => row.original.name },
  {
    id: 'waiting',
    accessorFn: (row) => row.waiting,
    header: 'Aguardando',
    meta: { align: 'right' },
    cell: ({ row }) => row.original.waiting,
  },
]

function renderTable(enableSorting: boolean) {
  render(
    <GenericTable
      data={[{ name: 'entrada', waiting: 3 }]}
      columns={columns}
      total={1}
      pageIndex={0}
      pageSize={1}
      onPageChange={() => undefined}
      onPageSizeChange={() => undefined}
      hidePagination
      enableSorting={enableSorting}
      sorting={[]}
      onSortingChange={() => undefined}
    />,
  )
}

/** A linha flex que guarda o título (e a seta) dentro do `<th>`. */
const titleRow = (name: string) => screen.getByText(name).closest('th')?.firstElementChild

describe('TableHeader e o alinhamento do título', () => {
  it.each([
    ['sem ordenação', false],
    ['com a seta de ordenação', true],
  ])('%s, `meta.align: right` põe o título à direita', (_case, enableSorting) => {
    renderTable(enableSorting)

    expect(titleRow('Aguardando')?.className).toContain('justify-end')
    expect(titleRow('Fila')?.className).not.toContain('justify-end')
  })
})
