import { loadDemoWorld } from '#/shared/mocks/demo-world'

import { registerHomeMockRoutes } from '#/features/home/mock/home-mock.routes'
import { registerNotebooksMockRoutes } from '#/features/notebooks/mock/notebooks-mock.routes'
import { registerMockExamsMockRoutes } from '#/features/mock-exams/mock/mock-exams-mock.routes'
import { registerQuestionsMockRoutes } from '#/features/questions/mock/questions-mock.routes'
import { registerLearnMockRoutes } from '#/features/learn/mock/learn-mock.routes'
import { registerFlashcardsMockRoutes } from '#/features/flashcards/mock/flashcards-mock.routes'
import { registerQuizMockRoutes } from '#/features/quiz/mock/quiz-mock.routes'
import { registerPerformanceMockRoutes } from '#/features/performance/mock/performance-mock.routes'
import { registerRankingMockRoutes } from '#/features/ranking/mock/ranking-mock.routes'
import { registerAccountMockRoutes } from '#/features/account/mock/account-mock.routes'

import { registerShellMockRoutes } from './shell-mock.routes'

/*
  As rotas de mock dos domínios, num chunk carregado só pela sessão demo
  (ADR 0002, decisão 5). Cada feature com rotas de mock entra nesta lista
  (direção app → feature), e o mundo da demonstração carrega antes de
  qualquer uma responder.
*/
const DOMAIN_MOCK_REGISTRARS: ReadonlyArray<() => void> = [
  registerShellMockRoutes,
  registerHomeMockRoutes,
  registerQuestionsMockRoutes,
  registerNotebooksMockRoutes,
  registerMockExamsMockRoutes,
  registerLearnMockRoutes,
  registerFlashcardsMockRoutes,
  registerQuizMockRoutes,
  registerPerformanceMockRoutes,
  registerRankingMockRoutes,
  registerAccountMockRoutes,
]

/** Carrega a amostra, monta o mundo e registra as rotas dos domínios. */
export async function loadDomainMocks(): Promise<void> {
  await loadDemoWorld()
  for (const register of DOMAIN_MOCK_REGISTRARS) register()
}
