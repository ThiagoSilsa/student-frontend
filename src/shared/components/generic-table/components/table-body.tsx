// React
import { useCallback } from 'react'

// TanStack Table
import { flexRender } from '@tanstack/react-table'

// Lib
import { columnHideClasses, columnWidth, startedOnRowControl } from '../lib/generic-table-row.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { Table } from '@tanstack/react-table'

export type TableBodyProps<TData> = {
  table: Table<TData>
  onRowClick?: (row: TData) => void
  getRowAriaLabel?: (row: TData) => string
  rowAsButton?: boolean
}

export function TableBody<TData>({
  table,
  onRowClick,
  getRowAriaLabel,
  rowAsButton = true,
}: TableBodyProps<TData>) {
  const isButton = Boolean(onRowClick) && rowAsButton

  const handleRowClick = useCallback(
    (row: TData, e: React.MouseEvent<HTMLTableRowElement>) => {
      if (startedOnRowControl(e)) return
      onRowClick?.(row)
    },
    [onRowClick],
  )

  const handleRowKeyDown = useCallback(
    (row: TData, e: React.KeyboardEvent<HTMLTableRowElement>) => {
      if (startedOnRowControl(e)) return
      if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        onRowClick(row)
      }
    },
    [onRowClick],
  )

  return (
    <tbody>
      {table.getRowModel().rows.map((row) => (
        <tr
          key={row.id}
          tabIndex={isButton ? 0 : undefined}
          role={isButton ? 'button' : undefined}
          aria-label={isButton && getRowAriaLabel ? getRowAriaLabel(row.original) : undefined}
          className={`border-border border-t transition-colors ${
            onRowClick ? 'hover:bg-muted/30 cursor-pointer' : 'hover:bg-muted/30'
          }`}
          onClick={(e) => handleRowClick(row.original, e)}
          onKeyDown={isButton ? (e) => handleRowKeyDown(row.original, e) : undefined}
        >
          {row.getVisibleCells().map((cell) => {
            return (
              <td
                key={cell.id}
                className={cn(
                  'min-w-0 overflow-hidden px-4 py-3 text-sm text-ellipsis',
                  columnHideClasses(cell.column.columnDef.meta, 'cell'),
                )}
                style={{
                  width: columnWidth(cell.column.columnDef),
                }}
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            )
          })}
        </tr>
      ))}
    </tbody>
  )
}
