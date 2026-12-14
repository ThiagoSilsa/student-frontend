import { brasiliaInstant, brasiliaWeekStart } from '#/shared/lib/brasilia-week.lib'
import type {
  QuestionComment,
  QuestionStatistics,
  WeeklyScore,
} from '#/shared/types/community.types'
import type { Question, StudyCatalog } from '#/shared/types/study-catalog.types'

import { demoUuid, hashText, randomInt, seededRandom } from '../demo-random.lib'
import { mockPerson } from '../mock-people.lib'

/*
  Os outros alunos da demonstração (regras de cursos e recorte, §7.3): dão
  volume ao ranking, à estatística das questões e aos comentários.

  Ninguém aqui tem histórico questão a questão: a estatística e o placar
  semanal são agregados direto, de forma determinística por questão, por aluno
  e por semana. É o bastante para as telas, e não pesa no carregamento.
*/

/** Quantos alunos fictícios a demonstração tem. */
export const DEMO_CROWD_SIZE = 30

/** Um aluno fictício. */
export interface CrowdStudent {
  id: string
  name: string
}

/** Taxa de acerto média da turma por dificuldade. */
const CROWD_ACCURACY = { easy: 0.72, medium: 0.55, hard: 0.38 } as const

/** Respostas de uma questão, de toda a turma. */
const CROWD_ANSWERS = { min: 30, max: 420 } as const

/** Uma a cada quantas questões tem comentários. */
const COMMENTED_EVERY = 3

/** Comentários numa questão comentada. */
const COMMENTS_PER_QUESTION = { min: 1, max: 3 } as const

/** Acertos de um aluno fictício numa semana inteira, num curso. */
const WEEKLY_CORRECT = { min: 15, max: 190 } as const

/** Um dia em milissegundos. */
const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Textos de comentário. São conteúdo de aluno, não texto da interface, e por
 * isso ficam em português, como as questões.
 */
const COMMENT_TEMPLATES: ReadonlyArray<(question: Question, wrongLetter: string) => string> = [
  (question) =>
    question.article
      ? `Questão resolvida pela letra da lei: ${question.article}.`
      : 'Questão resolvida pela letra da lei, vale reler o trecho.',
  (_, letter) => `Errei por confundir com a ${letter}. O comentário deixa claro o porquê.`,
  () => 'Boa questão para revisar na véspera da prova.',
  () => 'A pegadinha está no enunciado: leiam até o fim antes de marcar.',
  () => 'Acertei por eliminação. Alguém tem um macete para guardar isso?',
  () => 'Caiu uma bem parecida na última prova que eu fiz.',
  () => 'O trecho da lei no comentário resolve. Grifei no meu material.',
  (_, letter) => `Marquei a ${letter} na primeira vez. Agora não erro mais.`,
]

/**
 * Os alunos fictícios, com os nomes do catálogo `DEMO_PEOPLE`.
 *
 * @returns Os alunos, sempre na mesma ordem.
 */
export function buildDemoCrowd(): CrowdStudent[] {
  return Array.from({ length: DEMO_CROWD_SIZE }, (_, index) => ({
    id: demoUuid(`aluno-ficticio:${index}`),
    name: mockPerson(index).name,
  }))
}

/**
 * Estatística de uma questão: total de respostas e quantas foram para cada
 * alternativa (PRODUTO, §7). A alternativa certa leva a taxa da dificuldade;
 * entre as erradas, uma faz o papel de pegadinha e leva mais que as outras.
 *
 * @param question - Questão.
 * @returns A estatística, estável por questão.
 */
export function buildQuestionStatistics(question: Question): QuestionStatistics {
  const random = seededRandom(`estatistica:${question.id}`)
  const totalAnswers = randomInt(random, CROWD_ANSWERS.min, CROWD_ANSWERS.max)
  const rate = Math.min(
    0.95,
    Math.max(0.1, CROWD_ACCURACY[question.difficulty] + (random() - 0.5) * 0.24),
  )
  const correct = Math.round(totalAnswers * rate)
  const wrongIndexes = question.alternatives
    .map((_, index) => index)
    .filter((index) => index !== question.correctIndex)
  const trap = wrongIndexes[Math.floor(random() * wrongIndexes.length)]
  const weights = wrongIndexes.map((index) => (index === trap ? 3 : 1) * (0.5 + random()))
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0)

  const choiceCounts = question.alternatives.map(() => 0)
  choiceCounts[question.correctIndex] = correct
  let left = totalAnswers - correct
  wrongIndexes.forEach((index, position) => {
    const isLast = position === wrongIndexes.length - 1
    const count = isLast
      ? left
      : Math.round(((totalAnswers - correct) * weights[position]) / weightSum)
    const bounded = Math.min(left, count)
    choiceCounts[index] = bounded
    left -= bounded
  })

  return { questionId: question.id, totalAnswers, choiceCounts }
}

/**
 * Comentários dos alunos fictícios: uma a cada poucas questões tem de um a
 * três, dos últimos 28 dias.
 *
 * @param catalog - Catálogo.
 * @param now - Instante de referência (o relógio da demonstração).
 * @returns Os comentários, do mais antigo ao mais recente em cada questão.
 */
export function buildQuestionComments(catalog: StudyCatalog, now: Date): QuestionComment[] {
  const crowd = buildDemoCrowd()
  return catalog.questions.flatMap((question) => {
    if (hashText(question.id) % COMMENTED_EVERY !== 0) return []
    const random = seededRandom(`comentarios:${question.id}`)
    const count = randomInt(random, COMMENTS_PER_QUESTION.min, COMMENTS_PER_QUESTION.max)
    const wrongLetter = String.fromCharCode(
      65 + ((question.correctIndex + 1) % question.alternatives.length),
    )
    return Array.from({ length: count }, (_, index) => {
      const author = crowd[randomInt(random, 0, crowd.length - 1)]
      const template = COMMENT_TEMPLATES[randomInt(random, 0, COMMENT_TEMPLATES.length - 1)]
      const daysAgo = randomInt(random, 1, 28)
      return {
        id: demoUuid(`comentario:${question.id}:${index}`),
        questionId: question.id,
        authorId: author.id,
        authorName: author.name,
        text: template(question, wrongLetter),
        createdAt: new Date(now.getTime() - daysAgo * DAY_MS - index * 60_000).toISOString(),
        likes: randomInt(random, 0, 25),
        status: 'visible' as const,
      }
    }).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  })
}

/**
 * Os cursos de um aluno fictício: todos estão no primeiro curso do catálogo, e
 * cada um entra ou não nos outros, de forma estável.
 *
 * @param student - Aluno fictício.
 * @param courseIds - Cursos do catálogo, na ordem do catálogo.
 * @returns Os cursos do aluno.
 */
export function crowdStudentCourses(student: CrowdStudent, courseIds: string[]): string[] {
  return courseIds.filter(
    (courseId, index) => index === 0 || hashText(`${student.id}:${courseId}`) % 3 !== 0,
  )
}

/**
 * Placar semanal dos alunos fictícios num curso: acertos e respostas nas
 * questões do curso (premissa A3). Na semana em andamento, o placar é
 * proporcional ao que já passou da semana.
 *
 * @param input - Catálogo, curso, semana (`AAAA-MM-DD` da segunda) e o instante de referência.
 * @returns O placar dos alunos fictícios do curso, sem ordem.
 */
export function buildCrowdWeeklyScores(input: {
  catalog: StudyCatalog
  courseId: string
  weekKey: string
  now: Date
}): WeeklyScore[] {
  const courseIds = input.catalog.courses.map((course) => course.id)
  const weekStart = brasiliaInstant(input.weekKey, 0)
  const currentWeekStart = brasiliaWeekStart(input.now)
  if (weekStart > input.now) return []
  const elapsed =
    weekStart.getTime() === currentWeekStart.getTime()
      ? Math.min(1, (input.now.getTime() - weekStart.getTime()) / (7 * DAY_MS))
      : 1

  return buildDemoCrowd()
    .filter((student) => crowdStudentCourses(student, courseIds).includes(input.courseId))
    .map((student) => {
      const random = seededRandom(`placar:${student.id}:${input.courseId}:${input.weekKey}`)
      const fullWeek = randomInt(random, WEEKLY_CORRECT.min, WEEKLY_CORRECT.max)
      const correct = Math.round(fullWeek * elapsed)
      const rate = 0.45 + random() * 0.4
      return {
        studentId: student.id,
        name: student.name,
        correct,
        answered: Math.round(correct / rate),
      }
    })
}
