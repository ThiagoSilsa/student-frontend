import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'

import i18n from '#/i18n'

import { SubjectsTable } from './subjects-table'

import type { PerformanceDiscipline, PerformanceOutOfSyllabus } from '../types/performance.types'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}))

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

const discipline = (
  id: string,
  name: string,
  correct: number,
  answered: number,
): PerformanceDiscipline => ({
  id,
  name,
  answered,
  correct,
  questions: answered,
  pendingErrors: answered - correct,
  percentile: 40,
  classmates: 3,
  questionCount: 10,
  hasLearn: true,
  topics: [],
})

const DISCIPLINES = [
  discipline('11111111-1111-4111-8111-111111111111', 'Conhecimentos Específicos', 8, 10),
  discipline('22222222-2222-4222-8222-222222222222', 'Legislação Extravagante', 12, 20),
]

const OUTSIDE: PerformanceOutOfSyllabus = {
  answered: 14,
  correct: 6,
  questions: 13,
  pendingErrors: 7,
  disciplines: [
    discipline('33333333-3333-4333-8333-333333333333', 'Direitos Humanos', 2, 4),
    discipline('44444444-4444-4444-8444-444444444444', 'Raciocínio Lógico', 4, 10),
  ],
}

const rowNames = () =>
  screen.getAllByRole('rowheader').map((cell) => cell.querySelector('button, span')?.textContent)

const renderTable = (outOfSyllabus: PerformanceOutOfSyllabus | null) =>
  render(
    <SubjectsTable
      disciplines={DISCIPLINES}
      outOfSyllabus={outOfSyllabus}
      openIds={[]}
      onToggle={() => undefined}
      sort={{ key: 'accuracy', direction: 'desc' }}
      onSortChange={() => undefined}
      hasClass
    />,
  )

describe('SubjectsTable, grupo "Fora do edital" (regras de Desempenho, §4.18)', () => {
  it('sem o grupo, só as disciplinas', () => {
    renderTable(null)
    expect(screen.queryByText('Fora do edital')).toBeNull()
    expect(rowNames()).toEqual(['Conhecimentos Específicos', 'Legislação Extravagante'])
  })

  it('o grupo fica no fim, com as disciplinas dele ordenadas entre si', () => {
    renderTable(OUTSIDE)
    expect(rowNames()).toEqual([
      'Conhecimentos Específicos',
      'Legislação Extravagante',
      'Fora do edital',
      // Pela taxa, da maior para a menor: 50% antes de 40%.
      'Direitos Humanos',
      'Raciocínio Lógico',
    ])
  })

  it('a linha do grupo tem os números dele, sem turma e sem atalhos', () => {
    renderTable(OUTSIDE)
    const row = screen.getByText('Fora do edital').closest('tr')
    expect(row).not.toBeNull()
    const cells = within(row as HTMLElement).getAllByRole('cell')
    expect(cells.slice(0, 5).map((cell) => cell.textContent)).toEqual(['14', '6', '43%', '13', '7'])
    expect(within(row as HTMLElement).queryByRole('link')).toBeNull()
    expect(within(row as HTMLElement).queryByRole('button')).toBeNull()
    expect(row?.textContent).toContain(i18n.t('performance:subjects.out-of-syllabus-class'))
  })
})
