# Services

Services são responsáveis por:

- chamadas HTTP
- integração com APIs
- Não colocar lógica visual em services.
- Importado pelas mutations e Querys

Services não devem importar React.

Proibido:

- useState
- useEffect
- useQuery
- useMutation
- toast

Services devem ser agnósticos à UI.

Exemplo:

```ts
// Mapper
import { buildUnitListQuery } from '../mappers/unit.mapper'

// Types
import type {
  CreateUnitPayload,
  DeleteUnitResponse,
  UnitListParams,
  UnitListResponse,
  UnitEntity,
  UpdateUnitPayload,
} from '../types/unit.types'

// Controller
import baseController from '#/shared/controller/base.controller'

/**
 * Service de unidades.
 * Responsavel por toda comunicacao com a API de unidades.
 */
class UnitsService {
  /**
   * Lista unidades com paginacao e filtros.
   *
   * @param params - Parametros de listagem (limit, offset, name, isActive).
   * @returns Resposta paginada com array de unidades.
   */
  async list(params: UnitListParams): Promise<UnitListResponse> {
    const query = buildUnitListQuery(params)

    return baseController.makeRequest({
      endpoint: `/units?${query}`,
      method: 'GET',
    })
  }
}

const unitsService = new UnitsService()
export default unitsService
```
