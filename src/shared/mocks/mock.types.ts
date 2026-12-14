/**
 * Tipos do mecanismo de demonstração por conta mockada.
 *
 * São os contratos trocados entre o router, o registro e os handlers de cada
 * domínio. Tudo aqui é dado puro; nenhum `Response` é montado neste módulo.
 */

/** Métodos HTTP suportados pelas rotas de mock. */
export type MockHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

/**
 * Estado repassado ao resolver de uma rota de mock.
 *
 * Espelha o que o `BaseController` recebe (`endpoint`, `method`, `body`) e o
 * que o handler precisa para responder: parâmetros do caminho, busca da query
 * e corpo enviado.
 */
export interface MockRequestContext {
  /** Parâmetros extraídos do caminho (segmentos declarados com `:nome`). */
  params: Record<string, string>
  /** Parâmetros de busca da query string (preserva repetição e ordenação). */
  query: URLSearchParams
  /** Corpo enviado pela tela, quando houver. */
  body: unknown
  /** Endpoint original da chamada (caminho + query string). */
  endpoint: string
}

/**
 * O que um handler de rota devolve.
 *
 * A `Response` pronta — quando a rota precisa de status ou de cabeçalho próprio
 * — ou o **corpo**, que o router embrulha em JSON.
 *
 * Devolver o corpo é o que permite a um domínio cujo contrato **embute** o corpo
 * de outro endpoint pedi-lo pelo mecanismo: a Home do atendente traz dentro de si
 * o corpo de `GET /tasks`, e pedi-lo à feature vizinha seria uma dependência
 * entre features (`AGENTS.MD`).
 *
 * O corpo pode ser um **objeto** ou um **array de objetos**: o contrato tem as
 * duas formas (a listagem de metas responde um array cru), e as duas precisam
 * poder ser emprestadas. O array segue **tipado** — `unknown[]` aceitaria
 * qualquer coisa e deixaria de fora a única razão de o corpo ser emprestável.
 */
export type MockResult = Response | Record<string, unknown> | Record<string, unknown>[]

/** Assinatura de um handler de rota: recebe o contexto e devolve a resposta ou o corpo. */
export type MockResolver = (context: MockRequestContext) => MockResult

/**
 * Uma rota registrada.
 *
 * `patternText` guarda o padrão declarado (ex.: `/team/users/:id`) para que o
 * registro possa substituir uma rota igual registrada antes; `regex` e
 * `paramNames` são a compilação desse padrão.
 */
export interface MockRoute {
  method: MockHttpMethod
  /** Padrão de caminho declarado, sem query string. */
  patternText: string
  /** Expressão regular compilada a partir do padrão. */
  regex: RegExp
  /** Nomes dos parâmetros de rota, na ordem em que aparecem no padrão. */
  paramNames: string[]
  resolver: MockResolver
}
