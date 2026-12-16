import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { clearAuthSession, setAuthSession } from '#/shared/lib/auth-storage'
import {
  demoUserFromAccount,
  findDemoAccountByEmail,
  resetMockRoutes,
  resolveMockResponse,
} from '#/shared/mocks'
import {
  buildDemoWorld,
  parseStudyCatalog,
  readDemoStudent,
  readRawSeed,
  restoreDemoStudentState,
  setDemoWorld,
  updateDemoStudent,
} from '#/shared/mocks/demo-world'
import { stubMemoryStorage } from '#/shared/mocks/storage.test-support'
import { meSchema } from '#/shared/schemas/student-profile.schema'
import { studentPreferencesSchema } from '#/shared/schemas/student-preferences.schema'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { dataExportSchema, subscriptionSchema } from '../schemas/account.schema'
import { registerAccountMockRoutes } from './account-mock.routes'

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

beforeEach(() => {
  stubMemoryStorage('localStorage')
  restoreDemoStudentState()
  setDemoWorld(buildDemoWorld(catalog, new Date()))
  const account = findDemoAccountByEmail('aluno@demo.techlithy.com')
  if (!account) throw new Error('conta demo do aluno ausente')
  setAuthSession({ accessToken: 'token-demo', user: demoUserFromAccount(account) })
  resetMockRoutes()
  registerAccountMockRoutes()
})

afterEach(() => {
  restoreDemoStudentState()
  setDemoWorld(null)
  clearAuthSession()
  resetMockRoutes()
})

async function call(endpoint: string, method = 'GET', body?: unknown) {
  const response = resolveMockResponse({ endpoint, method, body })
  const text = await response.text()
  return { status: response.status, body: text ? (JSON.parse(text) as unknown) : null }
}

describe('preferências (regras de conta e privacidade, §4)', () => {
  it('começam em 20 e 20, e gravam dentro dos limites', async () => {
    expect(studentPreferencesSchema.parse((await call('/me/preferences')).body)).toEqual({
      dailyGoal: 20,
      flashcardsPerDay: 20,
    })
    const saved = await call('/me/preferences', 'PUT', { dailyGoal: 40, flashcardsPerDay: 10 })
    expect(saved.status).toBe(200)
    expect(readDemoStudent().preferences).toEqual({ dailyGoal: 40, flashcardsPerDay: 10 })
  })

  it('recusa fora dos limites', async () => {
    expect(
      (await call('/me/preferences', 'PUT', { dailyGoal: 4, flashcardsPerDay: 10 })).status,
    ).toBe(400)
    expect(
      (await call('/me/preferences', 'PUT', { dailyGoal: 20, flashcardsPerDay: 101 })).status,
    ).toBe(400)
    expect(
      (await call('/me/preferences', 'PUT', { dailyGoal: 20.5, flashcardsPerDay: 10 })).status,
    ).toBe(400)
  })
})

describe('PUT /me/profile (§3.1)', () => {
  it('troca o nome, sem os espaços das pontas', async () => {
    const { status, body } = await call('/me/profile', 'PUT', { name: '  Maria Clara  ' })
    expect(status).toBe(200)
    expect(meSchema.parse(body).name).toBe('Maria Clara')
    expect(readDemoStudent().profile.name).toBe('Maria Clara')
  })

  it('recusa nome curto demais ou longo demais', async () => {
    expect((await call('/me/profile', 'PUT', { name: ' A ' })).status).toBe(400)
    expect((await call('/me/profile', 'PUT', { name: 'x'.repeat(81) })).status).toBe(400)
  })
})

describe('assinatura (§6)', () => {
  it('cancela e reativa, recusando o repetido', async () => {
    const active = subscriptionSchema.parse((await call('/me/subscription')).body)
    expect(active).toMatchObject({ status: 'active', simulated: true })
    expect(active.charges.length).toBeGreaterThan(0)

    const canceled = subscriptionSchema.parse((await call('/me/subscription/cancel', 'POST')).body)
    expect(canceled.status).toBe('canceled')
    expect(canceled.nextChargeAt).toBeNull()
    expect(canceled.currentPeriodEnd).toBe(active.currentPeriodEnd)
    expect((await call('/me/subscription/cancel', 'POST')).status).toBe(409)

    const again = subscriptionSchema.parse((await call('/me/subscription/reactivate', 'POST')).body)
    expect(again.status).toBe('active')
    expect((await call('/me/subscription/reactivate', 'POST')).status).toBe(409)
  })
})

describe('privacidade (§7)', () => {
  it('exporta os dados do aluno', async () => {
    updateDemoStudent((state) => ({ ...state, profile: { name: 'Nome Novo' } }))
    const { status, body } = await call('/me/data-export')
    expect(status).toBe(200)
    const file = dataExportSchema.parse(body)
    expect(file.format).toBe('techlithy-estudos/1')
    expect((file.profile as { name: string }).name).toBe('Nome Novo')
    expect(
      (file.activity as { questionAnswers: unknown[] }).questionAnswers.length,
    ).toBeGreaterThan(0)
  })

  it('excluir e restaurar apagam o estado da sessão demo (§7.3 e §7.4)', async () => {
    updateDemoStudent((state) => ({
      ...state,
      preferences: { dailyGoal: 50, flashcardsPerDay: 50 },
    }))
    expect((await call('/me', 'DELETE')).status).toBe(204)
    expect(readDemoStudent().preferences.dailyGoal).toBe(20)

    updateDemoStudent((state) => ({ ...state, profile: { name: 'Outro' } }))
    expect((await call('/me/demo-reset', 'POST')).status).toBe(204)
    expect(readDemoStudent().profile.name).toBeNull()
  })
})
