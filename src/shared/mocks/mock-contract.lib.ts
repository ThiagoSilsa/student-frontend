/**
 * O que as rotas de mock repetiriam para espelhar o contrato (ADR 0002): a
 * recusa com o status da API e a leitura do corpo, venha ele como objeto ou
 * como texto.
 */

// Respostas
import { errorResponse } from './mock-response.lib'

/** Pedido fora do contrato: o mesmo desfecho que a API daria. */
export class MockContractError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

/**
 * Responde a recusa do contrato com o status da API; outro erro sobe.
 *
 * @param handler - O que a rota responde.
 * @returns A resposta, ou a recusa.
 */
export function guardMockContract(handler: () => Response): Response {
  try {
    return handler()
  } catch (cause) {
    if (cause instanceof MockContractError) return errorResponse(cause.message, cause.status)
    throw cause
  }
}

/**
 * O corpo do pedido como objeto, venha como objeto ou como texto JSON; o
 * resto vira objeto vazio (e a validação da rota responde o 400).
 *
 * @param body - O corpo que a tela mandou.
 * @returns O corpo como objeto.
 */
export function readMockBody(body: unknown): Record<string, unknown> {
  if (typeof body === 'string') {
    try {
      const parsed: unknown = JSON.parse(body)
      return typeof parsed === 'object' && parsed !== null
        ? (parsed as Record<string, unknown>)
        : {}
    } catch {
      return {}
    }
  }
  return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {}
}
