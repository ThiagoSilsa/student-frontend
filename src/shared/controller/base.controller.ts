// Lib
import { ApiError } from '../lib/api-error'
import { getAuthToken } from '../lib/auth-storage'
import { redirectToLogin } from '../lib/redirect-to-login'

// Mock (mecanismo de demonstração por conta mockada)
import { isMockSession } from '../mocks/mock-session.lib'
import { resolveMockResponse } from '../mocks/mock-registry'
import { whenMockReady } from '../mocks/mock-readiness.lib'

// Types
import type { BaseControllerObject } from '../schemas/base-controller.schema'
import type { ApiErrorPayload } from '../types/api-error.types'

/** De onde veio o token da chamada. */
type RequestCredentialSource = 'stored' | 'caller'

export class BaseController {
  async makeRequest({
    endpoint,
    method = 'GET',
    body,
    headers = {},
    isPublic = false,
    isFormData = false,
    responseType = 'auto',
    signal,
  }: BaseControllerObject) {
    // Sessão de demonstração (ADR 0001, decisão 3): nenhuma requisição sai do
    // navegador. O router de mocks devolve um Response montado localmente e o
    // restante — status, content-type, blob, texto, erro — segue pelo mesmo
    // handleResponse. Antes, espera as rotas e a amostra da demonstração, que
    // só uma sessão demo baixa (ADR 0002, decisão 5).
    if (isMockSession()) {
      await whenMockReady()
      const response = resolveMockResponse({ endpoint, method, body })
      return this.handleResponse(response, responseType)
    }

    const token = isPublic ? null : getAuthToken()
    // O cabeçalho que quem chama trouxe é o de outra sessão; o guardado o
    // substitui quando existe.
    const source: RequestCredentialSource =
      !token && Object.keys(headers).some((name) => name.toLowerCase() === 'authorization')
        ? 'caller'
        : 'stored'
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const contentTypeHeader: Record<string, string> = isFormData
      ? {}
      : { 'Content-Type': 'application/json' }

    const options: RequestInit = {
      method: method,
      signal,
      headers: { ...contentTypeHeader, ...headers },
    }

    if (body) {
      options.body = isFormData ? (body as FormData) : JSON.stringify(body)
    }

    const baseUrl = import.meta.env.VITE_API_URL
    const response = await fetch(`${baseUrl}${endpoint}`, options)
    return this.handleResponse(response, responseType, source)
  }

  /**
   * Lê a resposta, ou a transforma em `ApiError`.
   *
   * @param response A resposta da API.
   * @param responseType Se o corpo é arquivo.
   * @param source De onde veio o token da chamada. Só a recusa do token
   *   guardado (`stored`) é do login da aba e manda ao login no 401.
   */
  private async handleResponse(
    response: Response,
    responseType: 'auto' | 'blob',
    source: RequestCredentialSource = 'stored',
  ) {
    const contentType = response.headers.get('content-type') || ''

    if (!response.ok) {
      let errorData: ApiErrorPayload = {}

      // Corpo que não é JSON não veio do backend: é a página de erro de quem
      // está no caminho, como o Cloudflare num 502. Virar mensagem poria HTML
      // cru num toast; sem ela, o `payload.message` fica vazio.
      if (contentType.includes('application/json')) {
        errorData = (await response.json()) as ApiErrorPayload
      }

      // Se o token expirou (401), redireciona para o login
      if (response.status === 401 && source === 'stored') {
        redirectToLogin()
      }

      throw new ApiError(
        {
          ...errorData,
          statusCode: response.status,
        },
        'Erro na requisicao',
      )
    }

    if (responseType === 'blob') {
      return response.blob()
    }

    if (contentType.includes('application/json')) {
      return response.json()
    }

    return response.text()
  }
}
export default new BaseController()
