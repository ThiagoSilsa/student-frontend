# Hooks

## Usos principais de hooks:

### Handlers

Handlers são armazenados em use-<nome-da-feature>-handlers.tsx

E são chamados pela pagina;
Exemplo:

```js
// features/unit-management/unit-page.tsx
// --- Handlers (dialogs, filtros, submit) ---
const {
  formState,
  statusValue,
  handleStatusChange,
  handleOpenCreate,
  handleCloseForm,
  handleSubmitForm,
  handleCardClick,
} = useUnitHandlers({ updateSearch, search, createUnit })
```

### Mutations

Mutations são armazenados em use-<nome-da-feature>-mutation

E são chamados pela pagina;
Exemplo:

```ts
export function useUnitMutations() {
  const queryClient = useQueryClient()
  const { t } = useTranslation('unitManagement')
  const { t: tc } = useTranslation('common')

  /**
   * Mutation para criar uma nova unidade.
   */
  const createUnit = useMutation({
    mutationFn: (payload: CreateUnitPayload) => unitsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['units'] })
      queryClient.invalidateQueries({ queryKey: ['user-units'] })
      toast.success(t('notifications.create-success'))
    },
    onError: (error) => {
      toast.error(tc(getAPIErrorTranslationKey(error)))
    },
  })
  return {
    createUnit,
    updateUnit,
    deleteUnit,
  }
}
```

```ts
// features/unit-management/unit-page.tsx
const { createUnit } = useUnitMutations()
```

### Query

Query são armazenadas em use-<nome-da-feature>-query

E são chamados pela pagina;

Exemplo:

```ts
/**
 * Hook que busca uma unidade por ID.
 *
 * @param unitId - ID da unidade.
 * @returns Resultado da query com os dados da unidade.
 */
export function useUnitQuery(unitId: string) {
  return useQuery({
    queryKey: ['unit', unitId],
    queryFn: () => unitsService.getById(unitId),
    enabled: !!unitId,
  })
}
```

```ts
// features/unit-management/unit-page.tsx
// --- Queries / Mutations ---
const { data, isPending, error } = useUnitsQuery(listSearch)
const { createUnit } = useUnitMutations()
```

### Columns

Columns são armazenadas em use-<nome-da-feature>-columns
Utilizdos junto com generic-table

E são chamados pela pagina;

Exemplo:

```ts
export function useInterestItemColumns(actions: ColumnActions): ColumnDef<InterestItemEntity>[] {
  const { t } = useTranslation('interestItemsManagement')

  return [
    {
      id: 'isActive',
      header: t('table.isActive'),
      size: 5,
      cell: ({ row }) => {
        const item = row.original
        const Icon = item.isActive ? FiToggleRight : FiToggleLeft

        return (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => actions.onToggleActive(item.id)}
            aria-label={item.isActive ? t('actions.deactivate') : t('actions.activate')}
          >
            <Icon
              className={cn('size-5', item.isActive ? 'text-primary' : 'text-muted-foreground')}
            />
          </Button>
        )
      },...
  ]
}

export type { ColumnActions }

```

```ts
// features/interest-items-page.ts
// --- Colunas ---
const columnActions: ColumnActions = {
  onEdit: handleOpenEdit,
  onDelete: setDeleteTarget,
  onToggleActive: handleToggleActive,
}
const columns = useInterestItemColumns(columnActions)
```

### Outros

Alguns hooks não se encaixam nos exemplos acima, mas ainda são hooks por reagirem interação com usuário ou ter lógica react, exemplo:

```ts
//
// /shared/hooks/use-debounced-value.ts
export function useDebouncedValue<T>(value: T, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
```
