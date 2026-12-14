export { GenericTable } from './components/generic-table'
export { TablePagination } from './components/table-pagination'
export { useGenericTableSearch } from './hooks/use-generic-table-search'
export {
  GENERIC_TABLE_DEFAULT_LIMIT,
  GENERIC_TABLE_LIMIT_OPTIONS,
} from './constants/generic-table.constants'
export { genericTableSearchSchema, normalizeGenericTableLimit } from './lib/generic-table-limit.lib'

export type {
  GenericTableLimit,
  GenericTableProps,
  TableBreakpoint,
  TableContainerBreakpoint,
  TablePaginationLabels,
  TablePaginationProps,
  UseGenericTableSearchOptions,
  UseGenericTableSearchReturn,
} from './types/generic-table.types'
