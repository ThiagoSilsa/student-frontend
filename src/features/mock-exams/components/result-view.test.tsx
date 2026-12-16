import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'
import { buildDemoWorld, parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'

import { toAttemptView } from '../mock/mock-exams-mock.lib'
import { ResultView } from './result-view'

import type { AttemptView } from '../types/mock-exams.types'

/* O resultado de um curso que o aluno deixou, só para leitura (regras de Simulados, §2.4; D60). */

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}))

vi.mock('../hooks/use-start-mock-exam', () => ({
  useStartMockExam: () => ({ mutate: vi.fn(), isPending: false }),
}))

let enrolled: AttemptView
let left: AttemptView

beforeAll(async () => {
  await i18n.changeLanguage('pt')
  const catalog = parseStudyCatalog(await readRawSeed())
  const world = buildDemoWorld(catalog, new Date())
  const attempt = world.history.mockExamAttempts[0]
  const exam = world.mockExams.find((item) => item.id === attempt.mockExamId)
  const course = catalog.courses.find((item) => item.id === exam?.courseId)
  if (!exam || !course) throw new Error('tentativa fabricada ausente')
  const tentative = { kind: 'finished' as const, attempt }
  enrolled = toAttemptView({ catalog, course, exam, studentCourseIds: [course.id] }, tentative)
  left = toAttemptView({ catalog, course, exam, studentCourseIds: [] }, tentative)
})

describe('ResultView (regras de Simulados, §7 e §2.4)', () => {
  it('com o curso, mostra "Refazer" e "Voltar ao simulado", sem o aviso', () => {
    render(<ResultView attempt={enrolled} review={null} onReview={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Refazer' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Voltar ao simulado' })).toBeTruthy()
    expect(screen.queryByText(/Você não está mais neste curso/)).toBeNull()
  })

  it('de um curso deixado, mostra o resultado só para leitura, com o aviso e o link', () => {
    render(<ResultView attempt={left} review={null} onReview={vi.fn()} />)

    expect(left.courseLeft).toBe(true)
    expect(screen.getAllByText('Nota como no edital').length).toBeGreaterThan(0)
    expect(screen.getByText(/Você não está mais neste curso/)).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Escolher o curso de novo' }).getAttribute('href'),
    ).toBe('/onboarding')
    expect(screen.queryByRole('button', { name: 'Refazer' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Voltar ao simulado' })).toBeNull()
  })
})
