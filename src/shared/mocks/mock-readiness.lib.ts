/**
 * Prontidão do mecanismo de demonstração (ADR 0002, decisão 5).
 *
 * As rotas de mock dos domínios e a amostra de conteúdo ficam num chunk à
 * parte, que só uma sessão demo baixa. O bootstrap (`src/app/mocks`) registra
 * aqui **como** carregar; o `BaseController` espera a prontidão antes de
 * perguntar ao router. A carga acontece uma vez, na primeira requisição demo,
 * e quem só abre o login não baixa nada.
 *
 * Sem carregador registrado (testes, ou nenhum domínio com mock), a prontidão
 * é imediata. Se a carga falha, a próxima requisição tenta de novo.
 */

/** Como carregar os mocks dos domínios. */
export type MockLoader = () => Promise<void>

let loader: MockLoader | null = null
let ready: Promise<void> | null = null

/**
 * Registra o carregador dos mocks dos domínios.
 *
 * @param next - Carregador, ou `null` para tirar o registrado.
 */
export function setMockLoader(next: MockLoader | null): void {
  loader = next
  ready = null
}

/**
 * Espera os mocks dos domínios ficarem prontos, carregando na primeira vez.
 *
 * @returns Promessa resolvida quando as rotas e a amostra estão carregadas.
 */
export function whenMockReady(): Promise<void> {
  if (!loader) return Promise.resolve()
  ready ??= loader().catch((error: unknown) => {
    ready = null
    throw error
  })
  return ready
}
