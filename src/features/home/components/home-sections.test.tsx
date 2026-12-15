import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'

import i18n from '#/i18n'
import { TooltipProvider } from '#/shared/components/ui/tooltip'

import { HomeGrid } from './home-grid'

import type { HomeCourse, HomeSummary } from '../types/home.types'

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    search,
    ...props
  }: {
    children: React.ReactNode
    to: string
    search?: object
    'aria-label'?: string
  }) => (
    <a href={to} data-search={JSON.stringify(search ?? {})} aria-label={props['aria-label']}>
      {children}
    </a>
  ),
}))

/* Os cards novos do Início (regras do Início, §2.3 a §2.9, §3.4 a §3.6, §4.1, §4.2 e §9.2). */

const ANGRA: HomeCourse = {
  id: '47bdfb74-2bd0-579f-a75c-b327f12ff762',
  kind: 'contest',
  name: 'GCM de Angra dos Reis',
  shortName: 'GCM Angra',
  position: 'Guarda Civil Municipal de Angra dos Reis',
  organization: 'Prefeitura Municipal de Angra dos Reis',
  board: 'IDIB',
  notice: 'Edital nº 01/2026',
  vacancies: { immediate: 200, reserve: 250 },
  salaryCents: 387227,
  examDate: '2027-01-24',
  examPostponed: false,
  schedule: {
    authorizedOn: null,
    noticePublishedOn: '2026-11-18',
    registrationStart: '2026-11-18',
    registrationEnd: '2026-12-21',
  },
  disciplineCount: 8,
  topicCount: 20,
}

const SAO_GONCALO: HomeCourse = {
  ...ANGRA,
  id: 'f6f2c339-205e-5a8e-8055-f4b9ef9333ea',
  name: 'GM de São Gonçalo',
  board: 'Selecon',
  examDate: null,
  examPostponed: true,
  schedule: {
    authorizedOn: null,
    noticePublishedOn: '2026-09-23',
    registrationStart: '2026-09-28',
    registrationEnd: '2026-11-18',
  },
}

const FREE: HomeCourse = {
  ...ANGRA,
  id: 'ef1c141a-fa19-5510-b595-1fe21acd4e8a',
  kind: 'free',
  name: 'Raciocínio Lógico e Informática',
  position: null,
  organization: null,
  board: null,
  notice: null,
  vacancies: null,
  salaryCents: null,
  examDate: null,
  schedule: {
    authorizedOn: null,
    noticePublishedOn: null,
    registrationStart: null,
    registrationEnd: null,
  },
  disciplineCount: 2,
  topicCount: 4,
}

const TOPIC_ID = '7a1c4f0e-2b1a-5c3d-8e4f-0a1b2c3d4e5f'

/** Terça, 15/12/2026: a semana vai de 14 a 20/12. */
const SUMMARY: HomeSummary = {
  courseId: ANGRA.id,
  today: '2026-12-15',
  dailyGoal: { target: 20, answeredToday: 12 },
  rhythm: {
    correctToday: 9,
    week: [
      { date: '2026-12-14', answered: 0, correct: 0 },
      { date: '2026-12-15', answered: 12, correct: 9 },
      { date: '2026-12-16', answered: 0, correct: 0 },
      { date: '2026-12-17', answered: 0, correct: 0 },
      { date: '2026-12-18', answered: 0, correct: 0 },
      { date: '2026-12-19', answered: 0, correct: 0 },
      { date: '2026-12-20', answered: 0, correct: 0 },
    ],
  },
  streak: { days: 5, studiedToday: true },
  course: ANGRA,
  continueStudying: {
    topicId: TOPIC_ID,
    topicName: 'Crase',
    disciplineName: 'Língua Portuguesa',
    answeredAt: '2026-12-15T23:15:00Z',
    hasLearn: true,
  },
  flashcards: {
    dueToday: 20,
    reviewToday: 6,
    newToday: 14,
    reviewedToday: 0,
    returningCount: 0,
    nextReturnAt: null,
    deckSize: 55,
  },
  errorNotebook: {
    lastWeekStart: '2026-12-07',
    lastWeekEnd: '2026-12-13',
    lastWeekQuestions: 9,
    currentWeekQuestions: 0,
  },
  ranking: { position: 4, total: 21, correct: 30, answered: 44, gapToNext: 3 },
  nextMockExam: { status: 'none' },
}

/** Sem curso: só o que é global (§2.6). */
/** Sem curso, os flashcards do dia vêm do catálogo inteiro (§2.10). */
const NO_COURSE: HomeSummary = {
  ...SUMMARY,
  courseId: null,
  course: null,
  ranking: null,
  nextMockExam: null,
}

function renderGrid(summary: HomeSummary) {
  return render(
    <TooltipProvider>
      <HomeGrid summary={summary} />
    </TooltipProvider>,
  )
}

/** O link pelo nome acessível e a busca dele. */
function link(name: RegExp | string) {
  const element = screen.getByRole('link', { name })
  return {
    href: element.getAttribute('href'),
    search: JSON.parse(element.getAttribute('data-search') ?? '{}') as Record<string, unknown>,
  }
}

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('card do curso ativo (§2.3 e §2.4)', () => {
  it('mostra o concurso, a situação do edital e os dados que o curso tem', () => {
    renderGrid(SUMMARY)

    expect(screen.getByText('GCM de Angra dos Reis')).toBeTruthy()
    expect(
      screen.getByText(
        'Guarda Civil Municipal de Angra dos Reis · Prefeitura Municipal de Angra dos Reis',
      ),
    ).toBeTruthy()
    expect(screen.getByText('Situação do edital:').parentElement?.textContent).toBe(
      'Situação do edital:Inscrições abertas',
    )
    expect(screen.getByText('IDIB')).toBeTruthy()
    expect(screen.getByText('200 + 250 em cadastro de reserva')).toBeTruthy()
    expect(screen.getByText(/R\$\s3\.872,27/)).toBeTruthy()
    expect(screen.getByText('8 disciplinas · 20 assuntos')).toBeTruthy()
  })

  it('leva "Resolver questões" e "Estudar" ao assunto em que o aluno parou (§4.1)', () => {
    renderGrid(SUMMARY)

    expect(screen.getByText('Crase')).toBeTruthy()
    expect(screen.getByText('Hoje às 20:15')).toBeTruthy()
    expect(link('Resolver questões de Crase')).toEqual({
      href: '/questions',
      search: { topicIds: [TOPIC_ID] },
    })
    expect(link('Estudar Crase')).toEqual({ href: '/learn', search: { topicId: TOPIC_ID } })
  })

  it('no curso livre, mostra o nome e o tamanho, sem banca, vagas nem datas (§2.5)', () => {
    renderGrid({ ...SUMMARY, course: FREE })

    expect(screen.getByText('Curso livre')).toBeTruthy()
    expect(screen.getByText('2 disciplinas · 4 assuntos')).toBeTruthy()
    expect(screen.queryByText('Banca')).toBeNull()
    expect(screen.queryByText('Vagas')).toBeNull()
    expect(screen.queryByText('Datas importantes')).toBeNull()
  })
})

describe('datas importantes (§2.7 a §2.9)', () => {
  it('conta os dias até a prova e destaca a etapa atual da linha do tempo', () => {
    renderGrid(SUMMARY)

    expect(screen.getByText('Faltam 40 dias')).toBeTruthy()
    const steps = within(screen.getByRole('list', { name: 'Linha do tempo do concurso' }))
      .getAllByRole('listitem')
      .map((step) => step.getAttribute('aria-label'))
    expect(steps).toEqual([
      'Concurso autorizado: Data não informada (concluída)',
      'Edital publicado: 18/11/2026 (concluída)',
      'Inscrições: 18/11/2026 a 21/12/2026 (Agora)',
      'Prova: 24/01/2027 (a seguir)',
    ])
    expect(screen.getByRole('listitem', { current: 'step' }).getAttribute('aria-label')).toContain(
      'Inscrições',
    )
  })

  it('diz "Prova adiada" no lugar da contagem, com a prova como etapa atual', () => {
    renderGrid({ ...SUMMARY, course: SAO_GONCALO })

    expect(screen.getAllByText('Prova adiada').length).toBeGreaterThan(0)
    expect(screen.queryByText(/^Faltam \d+ dias?$/)).toBeNull()
    expect(screen.getByRole('listitem', { current: 'step' }).getAttribute('aria-label')).toBe(
      'Prova: Adiada (Próxima)',
    )
  })

  it('diz "É hoje" no dia da prova e "Prova realizada" depois', () => {
    const { unmount } = renderGrid({ ...SUMMARY, today: '2027-01-24' })
    expect(screen.getByText('É hoje')).toBeTruthy()
    unmount()

    renderGrid({ ...SUMMARY, today: '2027-01-25' })
    expect(screen.getAllByText('Prova realizada').length).toBeGreaterThan(0)
    expect(screen.queryByRole('listitem', { current: 'step' })).toBeNull()
  })
})

describe('seu ritmo (§3.4 a §3.6)', () => {
  it('mostra as questões de hoje, as taxas com as contagens e a meta', () => {
    renderGrid(SUMMARY)

    expect(screen.getByText('questões respondidas hoje')).toBeTruthy()
    expect(screen.getByText('75%')).toBeTruthy()
    expect(screen.getByText('9 acertos')).toBeTruthy()
    expect(screen.getByText('25%')).toBeTruthy()
    expect(screen.getByText('3 erros')).toBeTruthy()
    expect(screen.getByText('Faltam 8 questões para a meta')).toBeTruthy()
    expect(screen.getByText('5 dias seguidos com questões')).toBeTruthy()
    expect(link(/Ver desempenho/).href).toBe('/performance')
  })

  it('mostra a semana de segunda a domingo, com hoje e os dias que não chegaram sem "0"', () => {
    renderGrid(SUMMARY)

    const days = within(
      screen.getByRole('list', { name: 'Questões por dia nesta semana, de segunda a domingo' }),
    ).getAllByRole('listitem')
    expect(days).toHaveLength(7)
    const labels = days.map((day) => within(day).getByRole('img').getAttribute('aria-label'))
    expect(labels[0]).toBe('segunda-feira, 14 de dezembro: nenhuma questão')
    expect(labels[1]).toBe('terça-feira, 15 de dezembro: 12 questões, 9 acertos e 3 erros')
    expect(labels[2]).toBe('quarta-feira, 16 de dezembro: ainda não chegou')
    // O total vem antes do dia: segunda mostra o 0, hoje o 12; quarta em diante, nenhum total.
    expect(days[0].textContent).toMatch(/^0seg/)
    expect(days[1].textContent).toMatch(/^12ter/)
    expect(days[2].textContent).toMatch(/^qua/)
    expect(screen.getByText('12 questões nesta semana')).toBeTruthy()
  })

  it('lê hoje abaixo do gráfico, e o dia tocado ou sob o mouse (§3.5)', () => {
    renderGrid(SUMMARY)
    const readout = () =>
      screen.getByText(/^(segunda|terça|quarta)-feira, 1\d de dezembro: /, { selector: 'p' })

    expect(readout().textContent).toBe(
      'terça-feira, 15 de dezembro: 12 questões, 9 acertos e 3 erros',
    )

    fireEvent.click(screen.getByRole('img', { name: /^segunda-feira/ }))
    expect(readout().textContent).toBe('segunda-feira, 14 de dezembro: nenhuma questão')

    fireEvent.pointerEnter(screen.getByRole('img', { name: /^quarta-feira/ }), {
      pointerType: 'mouse',
    })
    expect(readout().textContent).toBe('quarta-feira, 16 de dezembro: ainda não chegou')
  })

  it('mostra "—" nas taxas sem resposta hoje', () => {
    renderGrid({
      ...SUMMARY,
      dailyGoal: { target: 20, answeredToday: 0 },
      rhythm: { ...SUMMARY.rhythm, correctToday: 0 },
    })

    expect(screen.getAllByText('—')).toHaveLength(2)
  })
})

describe('Início sem curso (§2.6, §2.10 e §4.2)', () => {
  it('convida a escolher o curso e mostra só o que é global', () => {
    renderGrid(NO_COURSE)

    expect(screen.getByText('Escolha o curso pretendido')).toBeTruthy()
    expect(link(/Escolher curso/).href).toBe('/onboarding')
    expect(screen.getByText(/Você também pode estudar sem curso/)).toBeTruthy()
    expect(screen.getByText('Seu ritmo')).toBeTruthy()
    expect(screen.getByText('Caderno de erros da semana')).toBeTruthy()
    expect(screen.getByText('Flashcards do dia')).toBeTruthy()
    expect(screen.queryByText('Ranking da semana')).toBeNull()
    expect(screen.queryByText('Próximo simulado')).toBeNull()
    expect(screen.queryByText('Datas importantes')).toBeNull()
  })

  it('usa o último assunto respondido em qualquer curso como próxima ação', () => {
    renderGrid(NO_COURSE)

    expect(link('Resolver questões de Crase').search).toEqual({ topicIds: [TOPIC_ID] })
    expect(link('Estudar Crase').search).toEqual({ topicId: TOPIC_ID })
  })

  it('sem nenhuma resposta, convida a começar por Questões ou pelo Aprendizado (§2.10)', () => {
    renderGrid({ ...NO_COURSE, continueStudying: null })

    expect(
      screen.getByText(
        'Você ainda não respondeu questões. Comece pelas questões ou pelo Aprendizado.',
      ),
    ).toBeTruthy()
    expect(link(/Resolver questões/)).toEqual({ href: '/questions', search: {} })
    expect(link(/Estudar/)).toEqual({ href: '/learn', search: {} })
  })
})
