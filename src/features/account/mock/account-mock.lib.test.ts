import { beforeAll, describe, expect, it } from 'vitest'

import {
  EMPTY_DEMO_ACTIVITY,
  emptyDemoCommunity,
  initialDemoStudentState,
  parseStudyCatalog,
  readRawSeed,
} from '#/shared/mocks/demo-world'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { subscriptionSchema } from '../schemas/account.schema'
import {
  DATA_EXPORT_FORMAT,
  DEMO_PLAN,
  addMonthsClamped,
  buildDataExport,
  buildSubscription,
  demoSubscriptionStart,
} from './account-mock.lib'

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

describe('addMonthsClamped (regras de conta e privacidade, §6.4)', () => {
  it('soma meses no mesmo dia, e no último dia de um mês mais curto', () => {
    expect(addMonthsClamped('2026-10-31', 0)).toBe('2026-10-31')
    expect(addMonthsClamped('2026-10-31', 1)).toBe('2026-11-30')
    expect(addMonthsClamped('2026-12-15', 1)).toBe('2027-01-15')
    expect(addMonthsClamped('2027-01-31', 1)).toBe('2027-02-28')
    expect(addMonthsClamped('2028-01-31', 1)).toBe('2028-02-29')
  })
})

describe('buildSubscription (§6.3 e §6.4)', () => {
  // Segunda, 14/12/2026, 12h em Brasília.
  const now = new Date('2026-12-14T15:00:00.000Z')

  it('ativa: as cobranças até hoje e a próxima no fim do período', () => {
    const subscription = buildSubscription({ startDate: '2026-10-30', now, canceledAt: null })

    expect(subscriptionSchema.parse(subscription)).toEqual(subscription)
    expect(subscription.status).toBe('active')
    expect(subscription.charges.map((charge) => charge.chargedAt.slice(0, 10))).toEqual([
      '2026-11-30',
      '2026-10-30',
    ])
    expect(
      subscription.charges.every((charge) => charge.amountCents === DEMO_PLAN.priceCents),
    ).toBe(true)
    expect(subscription.currentPeriodEnd).toBe('2026-12-30T03:00:00.000Z')
    expect(subscription.nextChargeAt).toBe('2026-12-30T12:00:00.000Z')
    expect(subscription.simulated).toBe(true)
  })

  it('cobra no dia de hoje quando hoje é o dia da cobrança', () => {
    const subscription = buildSubscription({ startDate: '2026-11-14', now, canceledAt: null })
    expect(subscription.charges).toHaveLength(2)
    expect(subscription.currentPeriodEnd.slice(0, 10)).toBe('2027-01-14')
  })

  it('cancelada: sem próxima cobrança, com o acesso até o fim do período', () => {
    const subscription = buildSubscription({
      startDate: '2026-10-30',
      now,
      canceledAt: '2026-12-14T14:00:00.000Z',
    })
    expect(subscription.status).toBe('canceled')
    expect(subscription.nextChargeAt).toBeNull()
    expect(subscription.currentPeriodEnd).toBe('2026-12-30T03:00:00.000Z')
  })

  it('cancelada: não cobra depois do cancelamento, e o período para de andar', () => {
    const subscription = buildSubscription({
      startDate: '2026-09-15',
      now,
      canceledAt: '2026-10-01T14:00:00.000Z',
    })
    expect(subscription.charges.map((charge) => charge.chargedAt.slice(0, 10))).toEqual([
      '2026-09-15',
    ])
    expect(subscription.currentPeriodEnd).toBe('2026-10-15T03:00:00.000Z')
  })

  it('a assinatura demo começa 45 dias antes do mundo', () => {
    expect(demoSubscriptionStart(now)).toBe('2026-10-30')
  })
})

describe('buildDataExport (§7.1)', () => {
  it('leva o perfil, os cursos, a atividade e a assinatura, sem dado de pagamento', () => {
    const state = {
      ...initialDemoStudentState(catalog),
      profile: { name: 'Nome Novo' },
      community: emptyDemoCommunity(),
    }
    const subscription = buildSubscription({
      startDate: '2026-10-30',
      now: new Date('2026-12-14T15:00:00.000Z'),
      canceledAt: null,
    })
    const file = buildDataExport({
      account: { id: 'aluno-demo', name: 'Aluno Demo', email: 'aluno@exemplo.com' },
      state,
      catalog,
      activity: EMPTY_DEMO_ACTIVITY,
      questionReports: [],
      subscription,
      now: new Date('2026-12-14T15:00:00.000Z'),
    })

    expect(file.format).toBe(DATA_EXPORT_FORMAT)
    expect(file.exportedAt).toBe('2026-12-14T15:00:00.000Z')
    expect(file.profile).toEqual({
      id: 'aluno-demo',
      name: 'Nome Novo',
      email: 'aluno@exemplo.com',
    })
    expect(file.courses).toHaveLength(state.courseIds.length)
    expect(file.preferences).toEqual({ dailyGoal: 20, flashcardsPerDay: 20 })
    expect(JSON.stringify(file)).not.toMatch(/card(Number|Holder)|cvv/i)
  })
})
