# Imports

Arquivos com mais de ~5 imports devem agrupá-los por categoria após rodar `npm run format`

Exemplo:

```ts
// Icons
import { GoPlus } from 'react-icons/go'
import { toast } from 'sonner'

// Hooks
import { useInterestItemsQuery } from '../hooks/use-interest-items-query'
import { useInterestItemMutations } from '../hooks/use-interest-item-mutations'
import { useInterestItemsHandler } from '../hooks/use-interest-items-handler'

// Mappers
import { normalizeInterestItemFormDefaults } from '../mappers/interest-item.mapper'
```
