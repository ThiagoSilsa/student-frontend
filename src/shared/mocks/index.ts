/**
 * Ponto de entrada público do mecanismo de demonstração por conta mockada.
 *
 * Os domínios (e o `BaseController`) consomem apenas o que este barrel exporta:
 * o router de mocks, os helpers de resposta, o relógio da demonstração e o
 * catálogo de contas demo + a detecção de sessão mock.
 */

export { mockRoute, matchMockRoute, normalizePath } from './mock-router.lib'
export type { MockMatch } from './mock-router.lib'

export {
  jsonResponse,
  errorResponse,
  noContentResponse,
  paginate,
  paginateRows,
  EMPTY_LIST_ENVELOPE,
} from './mock-response.lib'
export type { MockPage } from './mock-response.lib'

export {
  anchorDemoClock,
  demoNow,
  isoDaysBefore,
  minutesAfterDemo,
  minutesBeforeDemo,
  realNowIso,
  realTodayCivil,
  toCivilDateKey,
} from './mock-date.lib'

export { MockContractError, guardMockContract, readMockBody } from './mock-contract.lib'

export { setMockLoader, whenMockReady } from './mock-readiness.lib'
export type { MockLoader } from './mock-readiness.lib'

export { mockEmail, mockPerson, normalizeSearch } from './mock-people.lib'

export {
  registerMockRoutes,
  resetMockRoutes,
  resolveMockBody,
  resolveMockResponse,
} from './mock-registry'
export type { ResolveMockRequest } from './mock-registry'

export {
  DEMO_ACCOUNTS,
  DEMO_EMAIL_DOMAIN,
  DEMO_PASSWORD,
  demoUserFromAccount,
  findDemoAccountByEmail,
  isDemoEmail,
} from './mock-accounts/demo-accounts'
export type { DemoAccount, DemoAccountProfile } from './mock-accounts/demo-accounts'

export { getActiveDemoAccount, isDemoUser, isMockSession } from './mock-session.lib'

export type {
  MockHttpMethod,
  MockRequestContext,
  MockResolver,
  MockResult,
  MockRoute,
} from './mock.types'
