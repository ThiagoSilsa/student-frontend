// Lib
import { mainTopicId } from '#/shared/lib/question-topics.lib'

// Types
import type { Course, Question, SyllabusSection } from '#/shared/types/study-catalog.types'
import type {
  AttemptResult,
  CompositionLine,
  CutoffCondition,
  MockExamVerdict,
  ScoreLine,
} from '../types/mock-exams.types'

/*
  A nota e o corte do simulado (regras de Simulados, §6; ADR 0004, decisão 6),
  como no simulador antigo (`sessao.js`: `notaProva`, `vereditoLista`,
  `vereditoZero`). Corre no servidor: a tela recebe a nota pronta.
*/

/** Uma questão do simulado com a marcação (nula em branco). */
export type GradedChoice = { question: Question; choiceIndex: number | null }

/**
 * A seção do edital de cada questão: a primeira, na ordem do edital, que cobra
 * o assunto dela.
 *
 * @param course - O curso do simulado.
 * @param question - A questão.
 * @returns A seção, ou `undefined` quando o edital não cobra o assunto.
 */
export function sectionOf(course: Course, question: Question): SyllabusSection | undefined {
  return course.syllabus.find((section) =>
    section.topics.some((topic) => topic.topicId === mainTopicId(question)),
  )
}

/**
 * A composição do simulado (§3.1): cada seção do edital, com quantas questões
 * tem aqui e quantas a prova tem.
 *
 * @param course - O curso.
 * @param questions - As questões do simulado.
 * @returns As linhas, na ordem do edital.
 */
export function buildComposition(
  course: Course,
  questions: readonly Question[],
): CompositionLine[] {
  const counts = new Map<string, number>()
  for (const question of questions) {
    const section = sectionOf(course, question)
    if (section) counts.set(section.id, (counts.get(section.id) ?? 0) + 1)
  }
  return course.syllabus.map((section) => ({
    sectionId: section.id,
    name: section.name,
    group: section.group,
    questionCount: counts.get(section.id) ?? 0,
    examQuestions: section.examQuestions,
    weight: section.weight,
  }))
}

/**
 * Os pontos do simulado: as questões de cada seção × o peso dela.
 *
 * @param composition - A composição.
 * @returns O máximo de pontos.
 */
export function maxPointsOf(composition: readonly CompositionLine[]): number {
  return composition.reduce((total, line) => total + line.questionCount * line.weight, 0)
}

/**
 * Se o simulado tem a prova inteira (§6.3): cada seção com as questões da
 * prova e os pontos do edital.
 *
 * @param course - O curso.
 * @param composition - A composição.
 * @returns Se a prova está inteira.
 */
export function isComplete(course: Course, composition: readonly CompositionLine[]): boolean {
  return (
    composition.every((line) => line.questionCount >= line.examQuestions) &&
    maxPointsOf(composition) === course.totalPoints
  )
}

/**
 * A nota como no edital (§6.1): cada seção vale acertos × peso; as do mesmo
 * grupo somam numa linha, com as partes embaixo.
 */
function buildScoreLines(course: Course, choices: readonly GradedChoice[]): ScoreLine[] {
  const lines: ScoreLine[] = []
  for (const section of course.syllabus) {
    const mine = choices.filter((choice) => sectionOf(course, choice.question)?.id === section.id)
    if (mine.length === 0) continue
    const correct = mine.filter((choice) => choice.choiceIndex === choice.question.correctIndex)
    const name = section.group ?? section.name
    let line = lines.find((item) => item.name === name)
    if (!line) {
      line = {
        name,
        weight: section.weight,
        questionCount: 0,
        correctCount: 0,
        points: 0,
        maxPoints: 0,
        minimum: lineMinimum(course, section),
        parts: [],
      }
      lines.push(line)
    } else if (line.minimum !== null) {
      // Seções de áreas diferentes na mesma linha: vale o mínimo mais alto.
      line.minimum = Math.max(line.minimum, lineMinimum(course, section) ?? 0)
    }
    line.questionCount += mine.length
    line.correctCount += correct.length
    line.points += correct.length * section.weight
    line.maxPoints += mine.length * section.weight
    if (section.group) {
      line.parts.push({
        name: section.name,
        questionCount: mine.length,
        correctCount: correct.length,
      })
    }
  }
  return lines
}

/** O mínimo da linha (§6.2): o da área no edital, ou 1 ponto. Sem corte, nenhum. */
function lineMinimum(course: Course, section: SyllabusSection): number | null {
  if (!course.cutoff) return null
  const byArea = section.area ? course.cutoff.minimumsByArea?.[section.area] : undefined
  return byArea ?? 1
}

/** As condições do corte, cada uma com o resultado (§6.2 e §6.3). */
function buildConditions(
  course: Course,
  lines: readonly ScoreLine[],
  points: number,
  maxPoints: number,
  complete: boolean,
): CutoffCondition[] {
  const cutoff = course.cutoff
  if (!cutoff) return []
  const conditions: CutoffCondition[] = []
  if (cutoff.minimumPercent !== null) {
    const required = (maxPoints * cutoff.minimumPercent) / 100
    conditions.push({
      kind: 'percent',
      percent: cutoff.minimumPercent,
      required,
      achieved: points >= required,
    })
  }
  if (cutoff.minimumPoints !== null) {
    // Sem a prova inteira, o mínimo vale na proporção dos pontos do simulado.
    const required = complete
      ? cutoff.minimumPoints
      : (cutoff.minimumPoints * maxPoints) / course.totalPoints
    conditions.push({ kind: 'points', required, achieved: points >= required })
  }
  const minimums = [...new Set(lines.map((line) => line.minimum ?? 1))].sort((a, b) => a - b)
  for (const minimum of minimums) {
    const group = lines.filter((line) => (line.minimum ?? 1) === minimum)
    const failing = group.filter((line) => line.points < minimum).map((line) => line.name)
    conditions.push({
      kind: 'line-minimum',
      minimum,
      lines: group.map((line) => line.name),
      failing,
      achieved: failing.length === 0,
    })
  }
  return conditions
}

/**
 * O resultado do corte (§6.4).
 *
 * @param conditions - As condições.
 * @param complete - Se o simulado tem a prova inteira.
 * @param hasCutoff - Se o curso tem corte.
 * @returns Aprovado, eliminado, sem veredito, ou nulo sem corte.
 */
export function verdictOf(
  conditions: readonly CutoffCondition[],
  complete: boolean,
  hasCutoff: boolean,
): MockExamVerdict | null {
  if (!hasCutoff) return null
  if (conditions.some((condition) => !condition.achieved)) return 'failed'
  return complete ? 'passed' : 'inconclusive'
}

/**
 * A nota e o corte de uma tentativa (§6 e §7.1). Em branco conta como errada.
 *
 * @param course - O curso do simulado.
 * @param choices - As questões, na ordem da prova, com a marcação.
 * @returns O resultado.
 */
export function gradeAttempt(course: Course, choices: readonly GradedChoice[]): AttemptResult {
  const composition = buildComposition(
    course,
    choices.map((choice) => choice.question),
  )
  const complete = isComplete(course, composition)
  const lines = buildScoreLines(course, choices)
  const points = lines.reduce((total, line) => total + line.points, 0)
  const maxPoints = lines.reduce((total, line) => total + line.maxPoints, 0)
  const conditions = buildConditions(course, lines, points, maxPoints, complete)
  return {
    points,
    maxPoints,
    totalPoints: course.totalPoints,
    complete,
    missingSections: composition
      .filter((line) => line.questionCount < line.examQuestions)
      .map((line) => line.name),
    correctCount: choices.filter((choice) => choice.choiceIndex === choice.question.correctIndex)
      .length,
    blankCount: choices.filter((choice) => choice.choiceIndex === null).length,
    questionCount: choices.length,
    lines,
    conditions,
    verdict: verdictOf(conditions, complete, course.cutoff !== null),
    noticeItem: course.cutoff?.noticeItem ?? null,
    note: course.cutoff?.note ?? null,
  }
}
