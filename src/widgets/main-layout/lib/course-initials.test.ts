import { describe, expect, it } from 'vitest'

import { courseInitials } from './course-initials'

describe('courseInitials', () => {
  it('usa as duas primeiras palavras que contam', () => {
    expect(courseInitials('GCM Angra')).toBe('GA')
    expect(courseInitials('GM São Gonçalo')).toBe('GS')
  })

  it('pula as palavras curtas de ligação', () => {
    expect(courseInitials('RL e Informática')).toBe('RI')
  })

  it('dá uma letra para nome de uma palavra e ? sem nome', () => {
    expect(courseInitials('português')).toBe('P')
    expect(courseInitials('  ')).toBe('?')
  })
})
