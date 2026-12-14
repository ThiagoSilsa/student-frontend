import { describe, expect, it } from 'vitest'

import { sidebarItems } from '../config/sidebar-permission-buttons'
import { filterSidebarItemsByCourse } from './filter-sidebar-by-course'

import type { CourseContentCounts } from '#/shared/types/student-profile.types'

const withQuiz: CourseContentCounts = {
  questions: 120,
  summaries: 10,
  mindMaps: 8,
  quizzes: 3,
  flashcards: 40,
  mockExams: 2,
}

describe('filterSidebarItemsByCourse', () => {
  it('mostra o Quiz num curso com quiz', () => {
    const paths = filterSidebarItemsByCourse(sidebarItems, withQuiz).map((item) => item.path)
    expect(paths).toContain('/quiz')
  })

  it('tira o Quiz num curso sem quiz e mantém o resto (regras, §5.8)', () => {
    const paths = filterSidebarItemsByCourse(sidebarItems, { ...withQuiz, quizzes: 0 }).map(
      (item) => item.path,
    )
    expect(paths).not.toContain('/quiz')
    expect(paths).toHaveLength(sidebarItems.length - 1)
  })

  it('não tira nada enquanto o curso não carregou', () => {
    expect(filterSidebarItemsByCourse(sidebarItems, null)).toHaveLength(sidebarItems.length)
  })

  it('filtra também os filhos de um item', () => {
    const parent = { label: 'pai', icon: () => null, children: sidebarItems }
    const [filtered] = filterSidebarItemsByCourse([parent], { ...withQuiz, quizzes: 0 })
    expect(filtered?.children?.map((item) => item.path)).not.toContain('/quiz')
  })
})
