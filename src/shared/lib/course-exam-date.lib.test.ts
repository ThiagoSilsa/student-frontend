import { describe, expect, it } from 'vitest'

import { courseExamDateStatus } from './course-exam-date.lib'

describe('courseExamDateStatus (regras de cursos e recorte, §5.11)', () => {
  it('com data, a data', () => {
    expect(courseExamDateStatus({ examDate: '2027-01-24', examPostponed: false })).toEqual({
      kind: 'scheduled',
      date: '2027-01-24',
    })
  })

  it('sem data e adiada, "Prova adiada" (São Gonçalo)', () => {
    expect(courseExamDateStatus({ examDate: null, examPostponed: true })).toEqual({
      kind: 'postponed',
    })
  })

  it('sem data e sem marca, ou sem o campo, "Sem data marcada"', () => {
    expect(courseExamDateStatus({ examDate: null, examPostponed: false })).toEqual({
      kind: 'unscheduled',
    })
    expect(courseExamDateStatus({ examDate: null })).toEqual({ kind: 'unscheduled' })
  })

  it('a marca de adiada vale mais que a data cadastrada, como no Início', () => {
    expect(courseExamDateStatus({ examDate: '2027-03-01', examPostponed: true }).kind).toBe(
      'postponed',
    )
  })
})
