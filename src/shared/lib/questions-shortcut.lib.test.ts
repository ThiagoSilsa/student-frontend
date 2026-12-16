import { describe, expect, it } from 'vitest'

import { questionsShortcutSearch } from './questions-shortcut.lib'

describe('questionsShortcutSearch (regras de Cadernos, §5.14, e de Desempenho, §4.21)', () => {
  it('com "all", abre "Todas as questões" com o filtro', () => {
    expect(questionsShortcutSearch({ topicIds: ['t1'] }, 'all')).toEqual({
      scope: 'all',
      topicIds: ['t1'],
    })
    expect(questionsShortcutSearch({ disciplineIds: ['d1'] }, 'all')).toEqual({
      scope: 'all',
      disciplineIds: ['d1'],
    })
  })

  it('com "course" ou sem curso, vai só o filtro, sem escopo', () => {
    expect(questionsShortcutSearch({ topicIds: ['t1'] }, 'course')).toEqual({ topicIds: ['t1'] })
    expect(questionsShortcutSearch({ disciplineIds: ['d1'] }, null)).toEqual({
      disciplineIds: ['d1'],
    })
  })
})
