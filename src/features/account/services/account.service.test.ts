import { beforeEach, describe, expect, it, vi } from 'vitest'

import baseController from '#/shared/controller/base.controller'

import accountService from './account.service'

vi.mock('#/shared/controller/base.controller', () => ({
  default: { makeRequest: vi.fn() },
}))

const makeRequest = vi.mocked(baseController.makeRequest)
const COURSE = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'
const ME = {
  id: 'aluno',
  name: 'Maria',
  email: 'aluno@exemplo.com',
  courseIds: [COURSE],
  activeCourseId: COURSE,
}
const SUBSCRIPTION = {
  plan: { name: 'Plano', priceCents: 2990, currency: 'BRL', interval: 'month' },
  status: 'active',
  startedAt: '2026-10-30T12:00:00.000Z',
  currentPeriodEnd: '2026-12-30T03:00:00.000Z',
  nextChargeAt: '2026-12-30T03:00:00.000Z',
  canceledAt: null,
  charges: [],
  simulated: true,
}

beforeEach(() => {
  makeRequest.mockReset()
})

describe('accountService', () => {
  it('troca o nome em PUT /me/profile', async () => {
    makeRequest.mockResolvedValue(ME)
    await expect(accountService.updateProfile('Maria')).resolves.toEqual(ME)
    expect(makeRequest).toHaveBeenCalledWith({
      endpoint: '/me/profile',
      method: 'PUT',
      body: { name: 'Maria' },
    })
  })

  it('lê e grava as preferências', async () => {
    makeRequest.mockResolvedValue({ dailyGoal: 30, flashcardsPerDay: 10 })
    await expect(accountService.getPreferences()).resolves.toEqual({
      dailyGoal: 30,
      flashcardsPerDay: 10,
    })
    await accountService.savePreferences({ dailyGoal: 30, flashcardsPerDay: 10 })
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: '/me/preferences',
      method: 'PUT',
      body: { dailyGoal: 30, flashcardsPerDay: 10 },
    })
  })

  it('lê, cancela e reativa a assinatura', async () => {
    makeRequest.mockResolvedValue(SUBSCRIPTION)
    await expect(accountService.getSubscription()).resolves.toEqual(SUBSCRIPTION)
    await accountService.changeSubscription('cancel')
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: '/me/subscription/cancel',
      method: 'POST',
    })
    await accountService.changeSubscription('reactivate')
    expect(makeRequest).toHaveBeenLastCalledWith({
      endpoint: '/me/subscription/reactivate',
      method: 'POST',
    })
  })

  it('recusa assinatura fora do contrato', async () => {
    makeRequest.mockResolvedValue({ ...SUBSCRIPTION, status: 'paused' })
    await expect(accountService.getSubscription()).rejects.toThrow()
  })

  it('exporta, exclui e restaura', async () => {
    makeRequest.mockResolvedValue({ format: 'x/1', exportedAt: '2026-12-14T15:00:00.000Z', a: 1 })
    await expect(accountService.exportData()).resolves.toMatchObject({ format: 'x/1', a: 1 })
    makeRequest.mockResolvedValue('')
    await accountService.deleteAccount()
    expect(makeRequest).toHaveBeenLastCalledWith({ endpoint: '/me', method: 'DELETE' })
    await accountService.resetDemo()
    expect(makeRequest).toHaveBeenLastCalledWith({ endpoint: '/me/demo-reset', method: 'POST' })
  })
})
