import { describe, expect, it } from 'vitest'

import { courseScopedPath } from './course-scoped-path.lib'

const COURSE = '5b0c2d8e-1f3a-4b6c-9d7e-8f9a0b1c2d3e'

describe('courseScopedPath (ADR 0002, adendo do aluno sem curso)', () => {
  it('com curso, o curso primeiro e os outros parâmetros na ordem', () => {
    expect(courseScopedPath('/flashcards/session', COURSE, { mode: 'topic', topicId: 'x' })).toBe(
      `/flashcards/session?courseId=${COURSE}&mode=topic&topicId=x`,
    )
  })

  it('sem curso, sem courseId; sem parâmetro nenhum, sem "?"', () => {
    expect(courseScopedPath('/learn', null)).toBe('/learn')
    expect(courseScopedPath('/learn/search', null, { q: 'licença & 30' })).toBe(
      '/learn/search?q=licen%C3%A7a+%26+30',
    )
  })

  it('deixa de fora o parâmetro sem valor', () => {
    expect(courseScopedPath('/ranking', COURSE, { week: undefined })).toBe(
      `/ranking?courseId=${COURSE}`,
    )
  })
})
