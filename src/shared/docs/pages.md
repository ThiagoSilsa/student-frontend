# Pages

Pages são responsáveis por orquestrar a feature.

Podem:

- chamar hooks
- montar componentes
- controlar dialogs
- controlar filtros
- controlar search params

Não devem:

- chamar API diretamente
- conter validações Zod
- conter regras reutilizáveis
- conter transformação de dados
- useQuery dentro de pages
- useMutation dentro de pages

---

## Search Params

Filtros, paginação e ordenação devem ser persistidos na URL sempre que possível.

Utilizar:

```ts
const search = Route.useSearch()

const listSearch = useMemo<InterestItemListParams>(
  () => ({
    unitId,
    limit: search.limit,
    offset: search.offset,
    name: search.name,
    isActive: search.isActive,
    sortBy: search.sortBy,
    sortOrder: search.sortOrder,
  }),
  [
    unitId,
    search.limit,
    search.offset,
    search.name,
    search.isActive,
    search.sortBy,
    search.sortOrder,
  ],
)
```

Parâmetros de rota devem ser informados na rota:

/src/routes/\_authenticated/\_layout/management/unit.$unitId.tsx

```js
// Zod
const booleanParam = z.preprocess((value) => {
  if (value === 'true' || value === true) {
    return true
  }

  if (value === 'false' || value === false) {
    return false
  }

  return undefined
}, z.boolean().optional())

export const Route = createFileRoute('/_authenticated/_layout/management/unit/$unitId')({
  validateSearch: z.object({
    limit: z.coerce.number().catch(10),
    offset: z.coerce.number().catch(0),
    name: z.string().optional(),
    isActive: booleanParam,
    sortBy: z.enum(['name', 'weight']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
  component: withRouteAccess({ permissions: ['MANAGE_UNITS'] }, UnitDetailPage),
})
```
