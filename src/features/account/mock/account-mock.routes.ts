// Mocks
import {
  getActiveDemoAccount,
  jsonResponse,
  mockRoute,
  noContentResponse,
  readMockBody,
  realNowIso,
  registerMockRoutes,
} from '#/shared/mocks'
import {
  getDemoWorld,
  readDemoActivity,
  readDemoStudent,
  restoreDemoStudentState,
  settleExpiredMockExamDrafts,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'

// Schemas
import { studentPreferencesSchema } from '#/shared/schemas/student-preferences.schema'
import { updateProfileSchema } from '../schemas/account.schema'

// Local
import { buildDataExport, buildSubscription, demoSubscriptionStart } from './account-mock.lib'

// Types
import type { DemoStudentState } from '#/shared/mocks/demo-world'
import type { Me } from '#/shared/types/student-profile.types'

/*
  Minha conta (regras de conta e privacidade; ADR 0006): perfil,
  preferências, assinatura simulada, exportar e excluir. São o contrato do
  `student-backend` (ADR 0001, decisão 4), menos `POST /me/demo-reset`, que só
  existe na demonstração (decisão 4).
*/

/** Recusa no formato da API: o código vira a chave de tradução. */
function refuse(code: string, status: number): Response {
  return jsonResponse({ code, message: code, statusCode: status }, status)
}

/** O instante real: as escritas da sessão são de agora. */
function now(): Date {
  return new Date(realNowIso())
}

/** O aluno, no formato de `GET /me`, com o nome escolhido (ADR 0006, decisão 2). */
function toMe(state: DemoStudentState, account: { id: string; name: string; email: string }): Me {
  return {
    id: account.id,
    name: state.profile.name ?? account.name,
    email: account.email,
    courseIds: state.courseIds,
    activeCourseId: state.activeCourseId,
  }
}

/** A assinatura do aluno demo, no instante (§6). */
function currentSubscription(state: DemoStudentState) {
  return buildSubscription({
    startDate: state.subscription.startedOn ?? demoSubscriptionStart(getDemoWorld().builtAt),
    now: now(),
    canceledAt: state.subscription.canceledAt,
  })
}

/** Registra as rotas de mock de Minha conta. */
export function registerAccountMockRoutes(): void {
  registerMockRoutes([
    // §4: as preferências de estudo.
    mockRoute('GET', '/me/preferences', () => jsonResponse(readDemoStudent().preferences)),

    mockRoute('PUT', '/me/preferences', ({ body }) => {
      const parsed = studentPreferencesSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const next = updateDemoStudent((state) => ({ ...state, preferences: parsed.data }))
      return jsonResponse(next.preferences)
    }),

    // §3.1: o nome; o e-mail não muda pela tela (§3.2).
    mockRoute('PUT', '/me/profile', ({ body }) => {
      const account = getActiveDemoAccount()
      if (!account) return refuse('NAO_AUTENTICADO', 401)
      const parsed = updateProfileSchema.safeParse(readMockBody(body))
      if (!parsed.success) return refuse('VALIDATION_ERROR', 400)
      const next = updateDemoStudent((state) => ({ ...state, profile: { name: parsed.data.name } }))
      return jsonResponse(toMe(next, account))
    }),

    // §6: a assinatura, toda simulada.
    mockRoute('GET', '/me/subscription', () =>
      jsonResponse(currentSubscription(readDemoStudent())),
    ),

    // §6.5: cancelar vale no fim do período pago.
    mockRoute('POST', '/me/subscription/cancel', () => {
      if (readDemoStudent().subscription.canceledAt !== null) {
        return refuse('ASSINATURA_JA_CANCELADA', 409)
      }
      const next = updateDemoStudent((state) => ({
        ...state,
        subscription: {
          canceledAt: realNowIso(),
          startedOn: demoSubscriptionStart(getDemoWorld().builtAt),
        },
      }))
      return jsonResponse(currentSubscription(next))
    }),

    // §6.5: reativar desfaz o cancelamento, sem cobrança nova.
    mockRoute('POST', '/me/subscription/reactivate', () => {
      if (readDemoStudent().subscription.canceledAt === null) {
        return refuse('ASSINATURA_ATIVA', 409)
      }
      const next = updateDemoStudent((state) => ({
        ...state,
        subscription: { canceledAt: null, startedOn: null },
      }))
      return jsonResponse(currentSubscription(next))
    }),

    // §7.1: tudo o que o produto guarda do aluno.
    mockRoute('GET', '/me/data-export', () => {
      const account = getActiveDemoAccount()
      if (!account) return refuse('NAO_AUTENTICADO', 401)
      const instant = now()
      settleExpiredMockExamDrafts(instant)
      const state = readDemoStudent()
      const world = getDemoWorld()
      return jsonResponse(
        buildDataExport({
          account,
          state,
          catalog: world.catalog,
          activity: readDemoActivity(),
          questionReports: [...world.questionReports, ...state.community.questionReports],
          subscription: currentSubscription(state),
          now: instant,
        }),
      )
    }),

    // §7.3: na demonstração, excluir apaga o estado da sessão demo; a tela encerra a sessão.
    mockRoute('DELETE', '/me', () => {
      restoreDemoStudentState()
      return noContentResponse()
    }),

    // §7.4: restaurar a demonstração, sem sair.
    mockRoute('POST', '/me/demo-reset', () => {
      restoreDemoStudentState()
      return noContentResponse()
    }),
  ])
}
