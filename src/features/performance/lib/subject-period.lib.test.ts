import { describe, expect, it } from 'vitest'

import { isSubjectPeriod, resolveSubjectPeriod, subjectPeriodRequest } from './subject-period.lib'

const TODAY = '2026-12-15'

describe('resolveSubjectPeriod (regras de Desempenho, §4.6)', () => {
  it('conta hoje e os dias antes, em cada atalho', () => {
    expect(resolveSubjectPeriod({ period: 'today' }, TODAY)).toEqual({
      period: 'today',
      from: TODAY,
      to: TODAY,
    })
    expect(resolveSubjectPeriod({ period: '7d' }, TODAY)).toMatchObject({ from: '2026-12-09' })
    expect(resolveSubjectPeriod({ period: '15d' }, TODAY)).toMatchObject({ from: '2026-12-01' })
    expect(resolveSubjectPeriod({ period: '30d' }, TODAY)).toMatchObject({
      from: '2026-11-16',
      to: TODAY,
    })
  })

  it('sem período, vale o padrão de 7 dias (§4.12; D51)', () => {
    expect(resolveSubjectPeriod({}, TODAY)).toEqual({
      period: '7d',
      from: '2026-12-09',
      to: TODAY,
    })
  })

  it('atravessa a virada do ano', () => {
    expect(resolveSubjectPeriod({ period: '7d' }, '2027-01-03')).toMatchObject({
      from: '2026-12-28',
    })
  })

  it('o personalizado leva os dois dias, e o mesmo dia vale', () => {
    expect(
      resolveSubjectPeriod({ period: 'custom', from: '2026-12-01', to: '2026-12-10' }, TODAY),
    ).toEqual({ period: 'custom', from: '2026-12-01', to: '2026-12-10' })
    expect(
      resolveSubjectPeriod({ period: 'custom', from: '2026-12-10', to: '2026-12-10' }, TODAY),
    ).toMatchObject({ from: '2026-12-10', to: '2026-12-10' })
  })

  it('recusa período desconhecido e personalizado incompleto, inválido ou invertido', () => {
    expect(resolveSubjectPeriod({ period: '90d' }, TODAY)).toBeNull()
    expect(resolveSubjectPeriod({ period: 'custom', from: '2026-12-01' }, TODAY)).toBeNull()
    expect(
      resolveSubjectPeriod({ period: 'custom', from: '2026-02-30', to: '2026-03-01' }, TODAY),
    ).toBeNull()
    expect(
      resolveSubjectPeriod({ period: 'custom', from: '2026-12-10', to: '2026-12-01' }, TODAY),
    ).toBeNull()
  })
})

describe('subjectPeriodRequest (§4.6 e §9)', () => {
  it('sem nada no endereço (o link antigo também), pede o padrão de 7 dias (§4.12)', () => {
    expect(subjectPeriodRequest({})).toEqual({ period: '7d' })
  })

  it('pede o atalho e ignora dias soltos', () => {
    expect(subjectPeriodRequest({ period: '7d', from: '2026-12-01' })).toEqual({ period: '7d' })
  })

  it('pede o personalizado só com os dois dias, na ordem', () => {
    expect(
      subjectPeriodRequest({ period: 'custom', from: '2026-12-01', to: '2026-12-05' }),
    ).toEqual({ period: 'custom', from: '2026-12-01', to: '2026-12-05' })
    expect(subjectPeriodRequest({ period: 'custom', from: '2026-12-01' })).toEqual({
      period: '7d',
    })
    expect(
      subjectPeriodRequest({ period: 'custom', from: '2026-12-05', to: '2026-12-01' }),
    ).toEqual({ period: '7d' })
  })
})

describe('isSubjectPeriod', () => {
  it('reconhece os cinco períodos', () => {
    expect(['today', '7d', '15d', '30d', 'custom'].every(isSubjectPeriod)).toBe(true)
    expect(isSubjectPeriod('week')).toBe(false)
  })
})
