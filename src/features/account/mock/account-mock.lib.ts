// Lib
import { addCivilDays, brasiliaCivilDate, brasiliaInstant } from '#/shared/lib/brasilia-week.lib'

// Mocks
import { demoUuid } from '#/shared/mocks/demo-world'

// Types
import type { DemoStudentState } from '#/shared/mocks/demo-world'
import type { QuestionReport } from '#/shared/types/community.types'
import type { StudentActivity } from '#/shared/types/student-activity.types'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'
import type { DataExport, Subscription } from '../types/account.types'

/*
  Minha conta na demonstração (regras de conta e privacidade; ADR 0006):
  a assinatura simulada e o arquivo de "Baixar meus dados". Funções puras.
*/

/** O plano único da demonstração (§6.1); o valor é de demonstração (§6.2). */
export const DEMO_PLAN = {
  name: 'Techlithy Estudos',
  priceCents: 2990,
  currency: 'BRL',
  interval: 'month',
} as const

/** Há quantos dias a assinatura demo começou: duas cobranças pagas. */
export const DEMO_SUBSCRIPTION_AGE_DAYS = 45

/** Quantas cobranças a tela mostra (§6.4). */
export const CHARGES_SHOWN = 6

/** A hora, em Brasília, em que a cobrança simulada acontece. */
const CHARGE_MINUTES_OF_DAY = 9 * 60

/** O formato do arquivo exportado (§7.1; ADR 0006, decisão 4). */
export const DATA_EXPORT_FORMAT = 'techlithy-estudos/1'

/**
 * Soma meses a um dia civil, no mesmo dia do mês; num mês mais curto, o
 * último dia do mês (§6.4).
 *
 * @param civilDate - O dia, `AAAA-MM-DD`.
 * @param months - Quantos meses.
 * @returns O dia, `AAAA-MM-DD`.
 */
export function addMonthsClamped(civilDate: string, months: number): string {
  const [year, month, day] = civilDate.split('-').map(Number)
  const index = year * 12 + (month - 1) + months
  const targetYear = Math.floor(index / 12)
  const targetMonth = (index % 12) + 1
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${targetYear}-${pad(targetMonth)}-${pad(Math.min(day, lastDay))}`
}

/**
 * A assinatura no instante (§6.3 e §6.4): as cobranças mensais desde o
 * início até hoje (cancelada, só até o dia do cancelamento), o fim do período
 * pago e a situação. O período termina às 0h do dia da renovação, em
 * Brasília; a cobrança da renovação acontece nesse dia, às 9h.
 *
 * @param input - O dia do início (`AAAA-MM-DD`), o instante e o cancelamento.
 * @returns A assinatura.
 */
export function buildSubscription(input: {
  startDate: string
  now: Date
  canceledAt: string | null
}): Subscription {
  const today = brasiliaCivilDate(input.now)
  const canceled = input.canceledAt !== null
  const canceledOn = input.canceledAt ? brasiliaCivilDate(new Date(input.canceledAt)) : null
  const lastChargeDay = canceledOn !== null && canceledOn < today ? canceledOn : today
  const chargeDates: string[] = []
  for (let month = 0; addMonthsClamped(input.startDate, month) <= lastChargeDay; month += 1) {
    chargeDates.push(addMonthsClamped(input.startDate, month))
  }
  const renewalDay = addMonthsClamped(input.startDate, Math.max(1, chargeDates.length))
  return {
    plan: { ...DEMO_PLAN },
    status: canceled ? 'canceled' : 'active',
    startedAt: brasiliaInstant(input.startDate, CHARGE_MINUTES_OF_DAY).toISOString(),
    currentPeriodEnd: brasiliaInstant(renewalDay, 0).toISOString(),
    nextChargeAt: canceled
      ? null
      : brasiliaInstant(renewalDay, CHARGE_MINUTES_OF_DAY).toISOString(),
    canceledAt: input.canceledAt,
    charges: chargeDates
      .reverse()
      .slice(0, CHARGES_SHOWN)
      .map((date) => ({
        id: demoUuid(`cobranca:${date}`),
        chargedAt: brasiliaInstant(date, CHARGE_MINUTES_OF_DAY).toISOString(),
        amountCents: DEMO_PLAN.priceCents,
        status: 'paid' as const,
      })),
    simulated: true,
  }
}

/**
 * O dia em que a assinatura demo começou: alguns dias antes do mundo da
 * demonstração ser montado.
 *
 * @param builtAt - O instante em que o mundo foi montado.
 * @returns O dia, `AAAA-MM-DD`.
 */
export function demoSubscriptionStart(builtAt: Date): string {
  return addCivilDays(brasiliaCivilDate(builtAt), -DEMO_SUBSCRIPTION_AGE_DAYS)
}

/** O que o arquivo de dados precisa. */
export interface DataExportInput {
  account: { id: string; name: string; email: string }
  state: DemoStudentState
  catalog: StudyCatalog
  activity: StudentActivity
  /** As denúncias de questão do aluno: as fabricadas e as da sessão. */
  questionReports: readonly QuestionReport[]
  subscription: Subscription
  now: Date
}

/**
 * O arquivo de "Baixar meus dados" (§7.1): tudo o que o produto guarda do
 * aluno, sem dado de pagamento, num formato versionado.
 *
 * @param input - Conta, estado, catálogo, atividade, assinatura e instante.
 * @returns O arquivo.
 */
export function buildDataExport(input: DataExportInput): DataExport {
  const { account, state, catalog, activity, subscription } = input
  const courses = new Map(catalog.courses.map((course) => [course.id, course]))
  return {
    format: DATA_EXPORT_FORMAT,
    exportedAt: input.now.toISOString(),
    profile: {
      id: account.id,
      name: state.profile.name ?? account.name,
      email: account.email,
    },
    preferences: state.preferences,
    courses: state.courseIds.map((id) => ({
      id,
      name: courses.get(id)?.name ?? null,
      active: id === state.activeCourseId,
    })),
    subscription: {
      plan: subscription.plan.name,
      status: subscription.status,
      startedAt: subscription.startedAt,
      canceledAt: subscription.canceledAt,
      charges: subscription.charges,
    },
    activity,
    notebooks: state.notebooks,
    notebookResets: state.notebookResets,
    comments: state.community.comments,
    commentLikes: state.community.commentLikes,
    commentReports: state.community.commentReports,
    questionReports: input.questionReports,
  }
}
