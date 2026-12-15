import { describe, expect, it } from 'vitest'

import { COURSE_SCOPE_KEY, NO_COURSE_SCOPE, studentQueryKeys } from './student-query-keys.constant'

describe('studentQueryKeys.courseScope (ADR 0002, adendo do aluno sem curso)', () => {
  it('com curso, o curso; sem curso, o lugar fixo "none" sob o mesmo prefixo', () => {
    expect(studentQueryKeys.courseScope('abc')).toEqual(['course', 'abc'])
    expect(studentQueryKeys.courseScope(null)).toEqual(['course', NO_COURSE_SCOPE])
    expect(studentQueryKeys.courseScope(null).slice(0, 1)).toEqual([...COURSE_SCOPE_KEY])
  })
})
