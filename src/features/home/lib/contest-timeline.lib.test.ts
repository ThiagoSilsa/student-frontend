import { describe, expect, it } from 'vitest'

import { contestTimeline, examCountdown, noticeStatus } from './contest-timeline.lib'
import type { ContestDates } from './contest-timeline.lib'

/** O cronograma de Angra (edital nº 01/2026, Anexo V). */
const ANGRA: ContestDates = {
  kind: 'contest',
  examDate: '2027-01-24',
  examPostponed: false,
  schedule: {
    authorizedOn: null,
    noticePublishedOn: '2026-11-18',
    registrationStart: '2026-11-18',
    registrationEnd: '2026-12-21',
  },
}

/** São Gonçalo: inscrições encerradas e a prova adiada. */
const SAO_GONCALO: ContestDates = {
  kind: 'contest',
  examDate: null,
  examPostponed: true,
  schedule: {
    authorizedOn: null,
    noticePublishedOn: '2026-09-23',
    registrationStart: '2026-09-28',
    registrationEnd: '2026-11-18',
  },
}

const FREE: ContestDates = {
  kind: 'free',
  examDate: null,
  examPostponed: false,
  schedule: {
    authorizedOn: null,
    noticePublishedOn: null,
    registrationStart: null,
    registrationEnd: null,
  },
}

/** O estado de cada etapa, na ordem. */
const states = (course: ContestDates, today: string) =>
  contestTimeline(course, today).map((step) => step.state)

describe('noticeStatus', () => {
  it('segue a ordem do §2.4 ao longo do cronograma (regras do Início)', () => {
    const preNotice = { ...ANGRA, schedule: { ...ANGRA.schedule, noticePublishedOn: null } }
    expect(
      noticeStatus(
        {
          ...preNotice,
          schedule: { ...preNotice.schedule, registrationStart: null, registrationEnd: null },
        },
        '2026-11-01',
      ),
    ).toBe('pre-notice')
    expect(noticeStatus(ANGRA, '2026-11-17')).toBe('pre-notice')
    expect(noticeStatus(ANGRA, '2026-11-18')).toBe('registration-open')
    expect(noticeStatus(ANGRA, '2026-12-21')).toBe('registration-open')
    expect(noticeStatus(ANGRA, '2026-12-22')).toBe('registration-closed')
    expect(noticeStatus(ANGRA, '2027-01-24')).toBe('exam-today')
    expect(noticeStatus(ANGRA, '2027-01-25')).toBe('exam-done')
  })

  it('diz "edital publicado" entre a publicação e as inscrições', () => {
    expect(noticeStatus(SAO_GONCALO, '2026-09-25')).toBe('exam-postponed')
    const notAdjourned = { ...SAO_GONCALO, examPostponed: false }
    expect(noticeStatus(notAdjourned, '2026-09-25')).toBe('notice-published')
    expect(noticeStatus(notAdjourned, '2026-09-28')).toBe('registration-open')
  })

  it('põe a prova adiada à frente de tudo, e o curso livre não tem situação', () => {
    expect(noticeStatus(SAO_GONCALO, '2026-12-16')).toBe('exam-postponed')
    expect(noticeStatus({ ...ANGRA, examPostponed: true }, '2027-02-01')).toBe('exam-postponed')
    expect(noticeStatus(FREE, '2026-12-16')).toBeNull()
  })
})

describe('examCountdown', () => {
  it('conta os dias de Brasília até a prova (§2.7)', () => {
    expect(examCountdown(ANGRA, '2026-12-15')).toEqual({ kind: 'days', days: 40 })
    expect(examCountdown(ANGRA, '2027-01-23')).toEqual({ kind: 'days', days: 1 })
  })

  it('diz "é hoje" no dia e "realizada" depois', () => {
    expect(examCountdown(ANGRA, '2027-01-24')).toEqual({ kind: 'today' })
    expect(examCountdown(ANGRA, '2027-01-25')).toEqual({ kind: 'done' })
  })

  it('diz "adiada" com a prova adiada, mesmo com data, e "sem data" sem ela (§2.9)', () => {
    expect(examCountdown(SAO_GONCALO, '2026-12-15')).toEqual({ kind: 'postponed' })
    expect(examCountdown({ ...ANGRA, examPostponed: true }, '2026-12-15')).toEqual({
      kind: 'postponed',
    })
    expect(examCountdown(FREE, '2026-12-15')).toEqual({ kind: 'no-date' })
  })
})

describe('contestTimeline', () => {
  it('traz as quatro etapas na ordem, com as datas (§2.8)', () => {
    expect(contestTimeline(ANGRA, '2026-12-15')).toEqual([
      {
        key: 'authorized',
        start: null,
        end: null,
        state: 'done',
        started: false,
        postponed: false,
      },
      {
        key: 'notice',
        start: '2026-11-18',
        end: null,
        state: 'done',
        started: true,
        postponed: false,
      },
      {
        key: 'registration',
        start: '2026-11-18',
        end: '2026-12-21',
        state: 'current',
        started: true,
        postponed: false,
      },
      {
        key: 'exam',
        start: '2027-01-24',
        end: null,
        state: 'upcoming',
        started: false,
        postponed: false,
      },
    ])
  })

  it('destaca a etapa atual em cada fase do cronograma', () => {
    expect(states(ANGRA, '2026-11-10')).toEqual(['current', 'upcoming', 'upcoming', 'upcoming'])
    // O último dia das inscrições ainda é delas.
    expect(states(ANGRA, '2026-12-21')).toEqual(['done', 'done', 'current', 'upcoming'])
    // Encerradas as inscrições, a prova é a próxima, ainda não começada.
    expect(states(ANGRA, '2026-12-22')).toEqual(['done', 'done', 'done', 'current'])
    expect(contestTimeline(ANGRA, '2026-12-22')[3].started).toBe(false)
    expect(states(ANGRA, '2027-01-24')).toEqual(['done', 'done', 'done', 'current'])
    expect(contestTimeline(ANGRA, '2027-01-24')[3].started).toBe(true)
  })

  it('mantém as inscrições sem último dia como atuais, como a situação do edital', () => {
    const openEnded = { ...ANGRA, schedule: { ...ANGRA.schedule, registrationEnd: null } }

    expect(noticeStatus(openEnded, '2026-12-30')).toBe('registration-open')
    expect(states(openEnded, '2026-12-30')).toEqual(['done', 'done', 'current', 'upcoming'])
    // A prova começa e conclui as inscrições.
    expect(states(openEnded, '2027-01-24')).toEqual(['done', 'done', 'done', 'current'])
  })

  it('depois da prova, conclui todas e não destaca nenhuma', () => {
    expect(states(ANGRA, '2027-01-25')).toEqual(['done', 'done', 'done', 'done'])
  })

  it('com a prova adiada, a prova nunca conclui e fica como atual (§2.9)', () => {
    const steps = contestTimeline(SAO_GONCALO, '2026-12-16')

    expect(steps.map((step) => step.state)).toEqual(['done', 'done', 'done', 'current'])
    expect(steps[3]).toMatchObject({ start: null, postponed: true })
    expect(states(SAO_GONCALO, '2030-01-01')[3]).toBe('current')
  })

  it('não tem linha do tempo no curso livre (§2.5)', () => {
    expect(contestTimeline(FREE, '2026-12-16')).toEqual([])
  })
})
