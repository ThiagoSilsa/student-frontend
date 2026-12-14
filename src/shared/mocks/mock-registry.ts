/**
 * Registro central de rotas de mock e despacho das chamadas.
 *
 * Os domínios registram suas rotas aqui (via bootstrap no `src/app`) e o
 * `BaseController`, quando a sessão demo está ativa, pergunta a este módulo a
 * resposta. Endpoint sem rota declarada **nunca** cai na API real: GET devolve
 * o envelope vazio e mutações devolvem sucesso genérico.
 */

import { matchMockRoute } from './mock-router.lib'
import { EMPTY_LIST_ENVELOPE, errorResponse, jsonResponse } from './mock-response.lib'
import type { MockHttpMethod, MockRequestContext, MockResolver, MockRoute } from './mock.types'

/** Rotas registradas por todos os domínios. */
const registeredRoutes: MockRoute[] = []

/**
 * Registra rotas de um domínio.
 *
 * Uma rota com o mesmo método e o mesmo padrão de caminho já registrada é
 * substituída (útil no bootstrap e em recarregamento de módulo).
 */
export function registerMockRoutes(newRoutes: readonly MockRoute[]): void {
  for (const newRoute of newRoutes) {
    const existingIndex = registeredRoutes.findIndex(
      (route) => route.method === newRoute.method && route.patternText === newRoute.patternText,
    )
    if (existingIndex >= 0) registeredRoutes[existingIndex] = newRoute
    else registeredRoutes.push(newRoute)
  }
}

/** Limpa as rotas registradas (usado nos testes e em recarregamento). */
export function resetMockRoutes(): void {
  registeredRoutes.length = 0
}

/** Chamada que chega ao mecanismo de demonstração. */
export interface ResolveMockRequest {
  /** Caminho pedido, com a query string quando houver. */
  endpoint: string
  method?: MockHttpMethod | string
  /** Corpo enviado pela tela, quando houver. */
  body?: unknown
}

const DEFAULT_SUCCESS = { message: 'Operação concluída.' }

/** A rota que atende a chamada, com o contexto já montado para o handler. */
interface ResolvedRoute {
  resolver: MockResolver
  context: MockRequestContext
}

/**
 * Acha a rota da chamada e monta o contexto do handler.
 *
 * A query não participa do casamento do caminho, mas é repassada inteira —
 * `getAll` preserva chave repetida, que é como as listagens pedem várias
 * unidades.
 */
function findRoute({
  endpoint,
  method = 'GET',
  body = null,
}: ResolveMockRequest): ResolvedRoute | null {
  const fullEndpoint = String(endpoint ?? '')
  const queryIndex = fullEndpoint.indexOf('?')
  const path = queryIndex >= 0 ? fullEndpoint.slice(0, queryIndex) : fullEndpoint
  const query = new URLSearchParams(queryIndex >= 0 ? fullEndpoint.slice(queryIndex + 1) : '')
  const httpMethod = String(method).toUpperCase() as MockHttpMethod

  const match = matchMockRoute(registeredRoutes, httpMethod, path)
  if (!match) return null

  return {
    resolver: match.route.resolver,
    context: { params: match.params, query, body, endpoint: fullEndpoint },
  }
}

/**
 * Monta a resposta de demonstração para uma chamada.
 *
 * Devolve sempre um `Response` nativo — nunca faz `fetch` — para que o
 * tratamento já existente no `BaseController` continue valendo. Sem rota
 * declarada: GET → envelope vazio; mutação → sucesso genérico.
 */
export function resolveMockResponse(request: ResolveMockRequest): Response {
  const found = findRoute(request)
  const httpMethod = String(request.method ?? 'GET').toUpperCase() as MockHttpMethod

  if (!found) {
    if (httpMethod !== 'GET') return jsonResponse(DEFAULT_SUCCESS)
    if (import.meta.env.DEV) console.warn(`[mock] sem dados para ${httpMethod} ${request.endpoint}`)
    return jsonResponse(EMPTY_LIST_ENVELOPE)
  }

  try {
    const result = found.resolver(found.context)
    return result instanceof Response ? result : jsonResponse(result)
  } catch (cause) {
    console.error(`[mock] falha ao montar ${httpMethod} ${request.endpoint}`, cause)
    return errorResponse('Não foi possível montar os dados de demonstração.', 500)
  }
}

/**
 * O **corpo** cru de uma rota de mock.
 *
 * Existe para os contratos que embutem o corpo de outro endpoint: `GET /home`
 * traz dentro de si o de `GET /tasks`, e a Home o pede por aqui — pelo mecanismo,
 * e não importando a feature vizinha (`AGENTS.MD`).
 *
 * Diferente de `resolveMockResponse`, rota ausente ou rota que responde
 * `Response` própria **levantam erro**: as duas são erro de programação de quem
 * pediu o corpo, e devolver um envelope vazio faria a tela mostrar "sem dados"
 * onde o defeito é outro.
 */
export function resolveMockBody<T>(request: ResolveMockRequest): T {
  const label = `${String(request.method ?? 'GET').toUpperCase()} ${request.endpoint}`
  const found = findRoute(request)

  if (!found) throw new Error(`[mock] sem rota para ${label}`)

  const result = found.resolver(found.context)
  if (result instanceof Response) {
    throw new Error(`[mock] ${label} responde uma Response; use resolveMockResponse para lê-la.`)
  }

  return result as T
}
