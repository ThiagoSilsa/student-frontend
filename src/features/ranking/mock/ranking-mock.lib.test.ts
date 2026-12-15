import { beforeAll, describe, expect, it } from 'vitest'

import { parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { Question, StudyCatalog } from '#/shared/types/study-catalog.types'

import { rankingSchema } from '../schemas/ranking.schema'
import { buildRanking, toRankingWeek } from './ranking-mock.lib'

let catalog: StudyCatalog
let angra: string
let inCourse: Question[]
let outOfCourse: Question | undefined

// Quarta, 16/12/2026, 12h em Brasília: a semana em andamento começa em 14/12.
const NOW = new Date('2026-12-16T15:00:00.000Z')

function answer(
  question: Question,
  answeredAt: string,
  correct: boolean,
  n: number,
): QuestionAnswer {
  return {
    id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
    questionId: question.id,
    choiceIndex: 0,
    correct,
    answeredAt,
    origin: 'questions',
    notebookId: null,
  }
}

const crowd = [
  {
    studentId: '10000000-0000-4000-8000-000000000001',
    name: 'Bruna Lima Costa',
    correct: 5,
    answered: 8,
  },
  { studentId: '10000000-0000-4000-8000-000000000002', name: 'Ana Souza', correct: 2, answered: 2 },
  {
    studentId: '10000000-0000-4000-8000-000000000003',
    name: 'Carlos Dias',
    correct: 2,
    answered: 2,
  },
  { studentId: '10000000-0000-4000-8000-000000000004', name: 'Davi Reis', correct: 0, answered: 0 },
]

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  angra = catalog.courses.find((course) => course.kind === 'contest')?.id ?? ''
  inCourse = catalog.questions.filter((question) => question.courseIds.includes(angra))
  outOfCourse = catalog.questions.find((question) => !question.courseIds.includes(angra))
})

describe('toRankingWeek (regras de Ranking, §4.1)', () => {
  it('a semana em andamento é parcial e a anterior, fechada', () => {
    expect(toRankingWeek('2026-12-14', NOW)).toEqual({
      start: '2026-12-14',
      end: '2026-12-20',
      status: 'partial',
      closesAt: '2026-12-21T03:00:00.000Z',
    })
    expect(toRankingWeek('2026-12-07', NOW).status).toBe('closed')
  })
})

describe('buildRanking (§3 e §5)', () => {
  it('põe o aluno entre a turma, com o empate dividido e os nomes abreviados', () => {
    const answers = [
      answer(inCourse[0], '2026-12-15T12:00:00.000Z', true, 1),
      answer(inCourse[1], '2026-12-15T12:01:00.000Z', true, 2),
      answer(inCourse[2], '2026-12-15T12:02:00.000Z', false, 3),
      // Fora do curso e de outra semana: não contam.
      ...(outOfCourse ? [answer(outOfCourse, '2026-12-15T12:03:00.000Z', true, 4)] : []),
      answer(inCourse[3], '2026-12-10T12:00:00.000Z', true, 5),
    ]
    const ranking = buildRanking({
      catalog,
      courseId: angra,
      weekStart: '2026-12-14',
      crowd,
      student: { id: 'aluno-demo', name: 'Aluno Demo da Silva', answers },
      now: NOW,
    })

    expect(rankingSchema.parse(ranking)).toEqual(ranking)
    expect(ranking.entries.map((row) => [row.position, row.name, row.isMe])).toEqual([
      [1, 'Bruna C.', false],
      [2, 'Ana S.', false],
      [2, 'Carlos D.', false],
      [4, 'Aluno S.', true],
      [5, 'Davi R.', false],
    ])
    expect(ranking.me).toEqual({ position: 4, total: 5, correct: 2, answered: 3, gapToNext: 1 })
    expect(ranking.weeks).toHaveLength(13)
    expect(ranking.week.status).toBe('partial')
  })

  it('primeiro lugar não tem quanto falta; aluno sem resposta conta com zero', () => {
    const first = buildRanking({
      catalog,
      courseId: angra,
      weekStart: '2026-12-14',
      crowd: [],
      student: { id: 'aluno-demo', name: 'Aluno', answers: [] },
      now: NOW,
    })
    expect(first.me).toEqual({ position: 1, total: 1, correct: 0, answered: 0, gapToNext: null })
    expect(first.entries).toEqual([
      { position: 1, name: 'Aluno', correct: 0, answered: 0, isMe: true },
    ])
  })

  it('semana fechada conta a semana inteira', () => {
    const ranking = buildRanking({
      catalog,
      courseId: angra,
      weekStart: '2026-12-07',
      crowd: [],
      student: {
        id: 'aluno-demo',
        name: 'Aluno',
        answers: [answer(inCourse[0], '2026-12-13T23:00:00.000Z', true, 9)],
      },
      now: NOW,
    })
    expect(ranking.week).toMatchObject({ start: '2026-12-07', status: 'closed' })
    expect(ranking.me.correct).toBe(1)
  })
})
