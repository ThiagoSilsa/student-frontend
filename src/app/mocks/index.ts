/**
 * Bootstrap dos mocks de domínio.
 *
 * Garante que cada feature registre suas rotas no router de mocks (direção
 * app → feature) antes do primeiro request — quando a sessão demo estiver
 * ativa, o `BaseController` responde por elas (ADR 0001, decisão 3). Rota sem
 * mock nunca chega à rede: GET devolve vazio e escrita devolve sucesso.
 *
 * Cada feature com rotas de mock entra nesta lista (a sessão do aluno e os
 * cursos chegam na fase F2 do plano).
 */
const DOMAIN_MOCK_REGISTRARS: ReadonlyArray<() => void> = []

/** Registra todas as rotas de mock dos domínios. */
export function registerDomainMocks(): void {
  for (const register of DOMAIN_MOCK_REGISTRARS) register()
}
