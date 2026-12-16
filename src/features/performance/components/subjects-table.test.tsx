import { beforeAll, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'

import i18n from '#/i18n'
import { TooltipProvider } from '#/shared/components/ui/tooltip'

import { SubjectsTable } from './subjects-table'

import type {
  PerformanceDiscipline,
  PerformanceOutOfSyllabus,
  SubjectSort,
} from '../types/performance.types'

/** O Link vira uma âncora com o caminho e o endereço, para o teste ler o destino. */
vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    search,
    ...rest
  }: {
    children: React.ReactNode
    to: string
    search?: Record<string, unknown>
  }) => {
    const query = new URLSearchParams(
      Object.entries(search ?? {}).map(([key, value]) => [key, JSON.stringify(value)]),
    ).toString()
    return (
      <a href={query ? `${to}?${query}` : to} {...rest}>
        {children}
      </a>
    )
  },
}))

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

const discipline = (
  id: string,
  name: string,
  correct: number,
  answered: number,
  questionsScope: PerformanceDiscipline['questionsScope'] = 'course',
): PerformanceDiscipline => ({
  id,
  name,
  answered,
  correct,
  questions: answered,
  pendingErrors: answered - correct,
  percentile: 40,
  classmates: 3,
  questionsScope,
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
    discipline('33333333-3333-4333-8333-333333333333', 'Direitos Humanos', 2, 4, 'all'),
    discipline('44444444-4444-4444-8444-444444444444', 'Raciocínio Lógico', 4, 10, 'all'),
  ],
}

const rowNames = () =>
  screen.getAllByRole('rowheader').map((cell) => cell.querySelector('button, span')?.textContent)

const renderTable = (
  outOfSyllabus: PerformanceOutOfSyllabus | null,
  {
    disciplines = DISCIPLINES,
    sort = { key: 'accuracy', direction: 'desc' },
    onSortChange = () => undefined,
  }: {
    disciplines?: PerformanceDiscipline[]
    sort?: SubjectSort
    onSortChange?: (sort: SubjectSort) => void
  } = {},
) =>
  render(
    <TooltipProvider>
      <SubjectsTable
        disciplines={disciplines}
        outOfSyllabus={outOfSyllabus}
        openIds={[]}
        onToggle={() => undefined}
        sort={sort}
        onSortChange={onSortChange}
        hasClass
      />
    </TooltipProvider>,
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

  it('as disciplinas dentro do grupo abrem "Todas as questões" filtrado (§4.21)', () => {
    renderTable(OUTSIDE)
    const link = screen.getByRole('link', {
      name: 'Resolver questões de Direitos Humanos em Todas as questões',
    })
    const url = new URL(link.getAttribute('href') ?? '', 'http://x')
    expect(url.pathname).toBe('/questions')
    expect(JSON.parse(url.searchParams.get('scope') ?? '')).toBe('all')
    expect(JSON.parse(url.searchParams.get('disciplineIds') ?? '')).toEqual([
      '33333333-3333-4333-8333-333333333333',
    ])
    expect(screen.queryByText(i18n.t('performance:subjects.solve-none'))).toBeNull()
  })

  it('as disciplinas do edital continuam em "Meu curso", sem escopo (§4.10)', () => {
    renderTable(OUTSIDE)
    const link = screen.getByRole('link', { name: 'Resolver questões de Legislação Extravagante' })
    const url = new URL(link.getAttribute('href') ?? '', 'http://x')
    expect(url.searchParams.has('scope')).toBe(false)
    expect(JSON.parse(url.searchParams.get('disciplineIds') ?? '')).toEqual([
      '22222222-2222-4222-8222-222222222222',
    ])
  })
})

describe('SubjectsTable, cabe na tela (regras de Desempenho, §4.10 e §4.22)', () => {
  it('a turma não separa o número da palavra antes dele ao quebrar a linha (§4.22)', () => {
    renderTable(null)
    const row = screen.getByRole('rowheader', { name: /Legislação Extravagante/ }).closest('tr')
    const visible = row?.querySelector('[aria-hidden="true"]:not(svg)')
    expect(visible?.textContent).toBe('Melhor que\u00a040%')
  })

  it('cada atalho é um link de ícone com o nome completo para o leitor de tela', () => {
    renderTable(null)
    const solve = screen.getByRole('link', {
      name: 'Resolver questões de Conhecimentos Específicos',
    })
    const study = screen.getByRole('link', {
      name: 'Estudar Conhecimentos Específicos no Aprendizado',
    })
    expect(solve.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(study.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    // O texto ao lado do ícone é só do toque e fica fora do nome (o nome é o `aria-label`).
    const touchText = solve.querySelector('span')
    expect(touchText?.getAttribute('aria-hidden')).toBe('true')
    expect(touchText?.className).toContain('pointer-coarse:inline')
    expect(touchText?.className).toContain('hidden')
  })

  it('o foco do teclado mostra o texto do atalho no tooltip', async () => {
    renderTable(null)
    const solve = screen.getByRole('link', { name: 'Resolver questões de Legislação Extravagante' })
    await act(async () => {
      fireEvent.focus(solve)
    })
    expect((await screen.findByRole('tooltip')).textContent).toBe('Resolver questões')
  })

  it('sem questões no recorte, o haltere continua no foco, sem link, e diz o motivo', async () => {
    renderTable(null, {
      disciplines: [{ ...DISCIPLINES[0], questionCount: 0, hasLearn: false }],
    })
    const none = screen.getByRole('button', {
      name: 'O curso ativo não tem questões de Conhecimentos Específicos',
    })
    expect(none.getAttribute('aria-disabled')).toBe('true')
    expect(none.hasAttribute('disabled')).toBe(false)
    expect(none.className).toContain('cursor-not-allowed')
    expect(screen.queryByRole('link')).toBeNull()
    await act(async () => {
      fireEvent.focus(none)
    })
    expect((await screen.findByRole('tooltip')).textContent).toBe('Sem questões no curso')
  })

  it('sem questões fora do curso, o motivo é o catálogo inteiro, não o curso (§4.21)', async () => {
    renderTable({ ...OUTSIDE, disciplines: [{ ...OUTSIDE.disciplines[0], questionCount: 0 }] })
    const none = screen.getByRole('button', { name: 'Não há questões de Direitos Humanos' })
    expect(none.getAttribute('aria-disabled')).toBe('true')
    await act(async () => {
      fireEvent.focus(none)
    })
    expect((await screen.findByRole('tooltip')).textContent).toBe('Sem questões')
  })
})

describe('SubjectsTable, ordenação pelos títulos (regras de Desempenho, §4.11)', () => {
  it('o título em uso diz a direção, e clicar noutro pede a ordem dele', () => {
    const onSortChange = vi.fn()
    renderTable(null, { onSortChange })
    const accuracy = screen.getByRole('columnheader', { name: /Taxa/ })
    expect(accuracy.getAttribute('aria-sort')).toBe('descending')
    fireEvent.click(screen.getByRole('columnheader', { name: /Respostas/ }))
    expect(onSortChange).toHaveBeenCalledWith({ key: 'answered', direction: 'desc' })
  })

  it('a coluna dos atalhos não ordena', () => {
    renderTable(null)
    const actions = screen.getByRole('columnheader', { name: 'Atalhos' })
    expect(actions.hasAttribute('aria-sort')).toBe(false)
    expect(actions.hasAttribute('tabindex')).toBe(false)
  })

  it('as linhas seguem a ordem pedida', () => {
    renderTable(null, { sort: { key: 'answered', direction: 'desc' } })
    expect(rowNames()).toEqual(['Legislação Extravagante', 'Conhecimentos Específicos'])
  })
})
