import {
  brasiliaCivilDate,
  brasiliaInstant,
  brasiliaWeekStart,
  civilDaysBetween,
} from '#/shared/lib/brasilia-week.lib'
import { mainTopicId } from '#/shared/lib/question-topics.lib'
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

  Ninguém aqui tem histórico resposta a resposta: a estatística, o placar
  semanal e os números da turma no Desempenho são agregados direto, de forma
  determinística por questão, por aluno e por semana ou período. É o
  bastante para as telas, e não pesa no carregamento.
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

/** A régua de cada aluno fictício: a taxa média e a variação entre assuntos. */
const CROWD_SKILL = { min: 0.45, max: 0.85, spread: 0.3, floor: 0.15, ceiling: 0.97 } as const

/** Respostas por dia num assunto estudado, e a chance de o aluno estudar o assunto. */
const CROWD_PACE = { min: 0.4, max: 3, studiedChance: 0.75 } as const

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

/** Os números de um aluno fictício numa questão (ou numa linha), num período. */
export interface CrowdLine {
  answered: number
  correct: number
}

/** Os números de um aluno fictício por questão, num período. */
export interface CrowdQuestionLines {
  studentId: string
  /** Por id de questão (só as que ele respondeu no período). */
  questions: Map<string, CrowdLine>
}

/**
 * Quantos dias do período já passaram: os dias inteiros e, se o período
 * chega a hoje, a parte de hoje que já passou em Brasília.
 *
 * @param from - Primeiro dia, `AAAA-MM-DD`.
 * @param to - Último dia, `AAAA-MM-DD`.
 * @param now - O instante de referência.
 * @returns Os dias, com fração; zero se o período ainda não começou.
 */
export function elapsedPeriodDays(from: string, to: string, now: Date): number {
  const today = brasiliaCivilDate(now)
  const last = to < today ? to : today
  if (last < from) return 0
  const wholeDays = civilDaysBetween(from, last) + (last === today ? 0 : 1)
  const todayPart =
    last === today ? (now.getTime() - brasiliaInstant(today, 0).getTime()) / DAY_MS : 0
  return wholeDays + Math.min(1, Math.max(0, todayPart))
}

/**
 * Reparte um total entre `parts` partes, na ordem: cada uma leva a divisão
 * inteira, e as primeiras levam uma a mais até acabar o resto.
 *
 * @param total - O total.
 * @param parts - Quantas partes (uma ou mais).
 * @param index - A posição da parte.
 * @returns A parte da posição.
 */
function shareOf(total: number, parts: number, index: number): number {
  return Math.floor(total / parts) + (index < total % parts ? 1 : 0)
}

/**
 * Os números por questão dos alunos fictícios de um curso, num período, para
 * a posição na turma do Desempenho (regras de Desempenho, §4.9 e §4.19; ADR
 * 0002, adendos do percentil e da turma por questão). Como o Desempenho, os
 * números de cada um são globais: ele estuda os assuntos de todos os seus
 * cursos, cada um num ritmo diário e com uma taxa próprios, estáveis por
 * aluno e assunto, e as respostas do assunto se repartem entre as questões
 * que o têm como principal, numa ordem estável por aluno, com os acertos na
 * mesma proporção. Período
 * mais longo, mais respostas; nada é sorteado por período. Por questão, para
 * a disciplina contar cada questão uma vez, como a do aluno (§4.19).
 *
 * @param input - Catálogo, curso, período (dias de Brasília, os dois entram) e o instante.
 * @returns Os alunos fictícios do curso, com os números de cada questão respondida.
 */
export function buildCrowdQuestionLines(input: {
  catalog: StudyCatalog
  courseId: string
  from: string
  to: string
  now: Date
}): CrowdQuestionLines[] {
  const { catalog, courseId } = input
  const courseIds = catalog.courses.map((course) => course.id)
  const days = elapsedPeriodDays(input.from, input.to, input.now)

  return buildDemoCrowd()
    .filter((student) => crowdStudentCourses(student, courseIds).includes(courseId))
    .map((student) => {
      const mine = crowdStudentCourses(student, courseIds)
      // As questões dos cursos do aluno, pelo assunto principal.
      const byTopic = new Map<string, Question[]>()
      for (const question of catalog.questions) {
        if (!question.courseIds.some((id) => mine.includes(id))) continue
        const topicId = mainTopicId(question)
        byTopic.set(topicId, [...(byTopic.get(topicId) ?? []), question])
      }
      const level = seededRandom(`nivel:${student.id}`)
      const base = CROWD_SKILL.min + level() * (CROWD_SKILL.max - CROWD_SKILL.min)
      const questions = new Map<string, CrowdLine>()
      for (const [topicId, list] of byTopic) {
        const random = seededRandom(`ritmo:${student.id}:${topicId}`)
        if (random() >= CROWD_PACE.studiedChance) continue
        const pace = CROWD_PACE.min + random() * (CROWD_PACE.max - CROWD_PACE.min)
        const skill = Math.min(
          CROWD_SKILL.ceiling,
          Math.max(CROWD_SKILL.floor, base + (random() - 0.5) * CROWD_SKILL.spread),
        )
        const answered = Math.floor(pace * days)
        const correct = Math.round(answered * skill)
        // A ordem estável por aluno decide quem leva o resto da divisão.
        const ordered = [...list].sort(
          (a, b) =>
            hashText(`${student.id}:${a.id}`) - hashText(`${student.id}:${b.id}`) ||
            a.id.localeCompare(b.id),
        )
        // Os acertos acompanham as respostas de cada questão (arredondando o
        // acumulado): a taxa de cada uma fica perto da do assunto, e a soma é exata.
        let before = 0
        ordered.forEach((question, index) => {
          const share = shareOf(answered, ordered.length, index)
          if (share === 0) return
          const correctBefore = Math.round((correct * before) / answered)
          before += share
          const correctAfter = Math.round((correct * before) / answered)
          questions.set(question.id, { answered: share, correct: correctAfter - correctBefore })
        })
      }
      return { studentId: student.id, questions }
    })
}
