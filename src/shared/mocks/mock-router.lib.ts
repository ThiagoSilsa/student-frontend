/**
 * Declaração e casamento de rotas de mock.
 *
 * Uma rota é criada com `mockRoute(método, padrão, resolver)` — o padrão usa a
 * notação de caminho com `:param` (ex.: `/team/users/:id`), compilado para uma
 * expressão regular com grupos nomeados. O casamento prioriza rotas fixas
 * (sem `:param`) sobre as parametrizadas: `/team/users/me` não pode casar com
 * `/team/users/:id` quando existe a rota fixa.
 */

import type { MockHttpMethod, MockResolver, MockRoute } from './mock.types'

const PARAM_SEGMENT = /^:([A-Za-z0-9_]+)$/

/** Remove as barras das pontas de um caminho. */
export function normalizePath(path: string): string {
  return path.trim().replace(/^\/+|\/+$/g, '')
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Compila um padrão de caminho em expressão regular + nomes de parâmetros. */
function compilePattern(path: string): { regex: RegExp; paramNames: string[] } {
  const paramNames: string[] = []
  const segments = normalizePath(path).split('/').filter(Boolean)

  const source = segments
    .map((segment) => {
      const param = segment.match(PARAM_SEGMENT)
      if (param) {
        paramNames.push(param[1])
        return '([^/]+)'
      }
      return escapeRegExp(segment)
    })
    .join('/')

  return { regex: new RegExp(`^${source}$`), paramNames }
}

/** Cria uma rota de mock a partir de método, padrão de caminho e resolver. */
export function mockRoute(method: MockHttpMethod, path: string, resolver: MockResolver): MockRoute {
  const { regex, paramNames } = compilePattern(path)
  return { method, patternText: path, regex, paramNames, resolver }
}

/** Resultado de um casamento: a rota vencedora e os parâmetros extraídos. */
export interface MockMatch {
  route: MockRoute
  params: Record<string, string>
}

/**
 * Encontra a melhor rota para um método e caminho.
 *
 * Rotas fixas vencem as parametrizadas para o mesmo método; entre rotas do
 * mesmo tipo, vence a primeira registrada. Devolve `null` quando nada casa.
 */
export function matchMockRoute(
  routes: readonly MockRoute[],
  method: MockHttpMethod,
  path: string,
): MockMatch | null {
  const wantedMethod = String(method).toUpperCase() as MockHttpMethod
  const candidate = normalizePath(path)
  const fixed: MockRoute[] = []
  const parametrized: MockRoute[] = []

  for (const route of routes) {
    if (route.method !== wantedMethod) continue
    if (route.paramNames.length === 0) fixed.push(route)
    else parametrized.push(route)
  }

  const tryMatch = (pool: MockRoute[]): MockMatch | null => {
    for (const route of pool) {
      const match = candidate.match(route.regex)
      if (!match) continue

      const params: Record<string, string> = {}
      route.paramNames.forEach((name, index) => {
        const value = match[index + 1]
        if (value !== undefined) params[name] = decodeURIComponent(value)
      })
      return { route, params }
    }
    return null
  }

  return tryMatch(fixed) ?? tryMatch(parametrized)
}
