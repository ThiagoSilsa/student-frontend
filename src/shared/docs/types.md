# Types

Types armazenam os tipos da feature, componentes complexos, shared ou widgets;

Exemplos:

```ts
// /features/interest-items/types
/** Parametros de listagem de itens de interesse. */
export type InterestItemListParams = {
  unitId: string
  limit: number
  offset: number
  name?: string
  isActive?: boolean
  sortBy?: 'name' | 'weight'
  sortOrder?: 'asc' | 'desc'
}
```
