import { setMockLoader } from '#/shared/mocks'

/**
 * Bootstrap dos mocks de domínio.
 *
 * Registra **como** carregar as rotas de mock dos domínios e a amostra da
 * demonstração (ADR 0002, decisão 5): o `BaseController` espera a prontidão
 * na primeira requisição de uma sessão demo, e só então o chunk
 * `domain-mocks` é baixado. Fora da sessão demo, nada carrega. Rota sem mock
 * nunca chega à rede: GET devolve vazio e escrita devolve sucesso (ADR 0001,
 * decisão 3).
 */
export function registerDomainMocks(): void {
  setMockLoader(() => import('./domain-mocks').then((module) => module.loadDomainMocks()))
}
