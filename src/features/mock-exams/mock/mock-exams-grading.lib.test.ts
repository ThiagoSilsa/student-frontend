import { beforeAll, describe, expect, it } from 'vitest'

import { buildDemoMockExams, parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'
import type { Course, MockExam, Question, StudyCatalog } from '#/shared/types/study-catalog.types'

import {
  buildComposition,
  gradeAttempt,
  isComplete,
  sectionOf,
  verdictOf,
} from './mock-exams-grading.lib'
import type { GradedChoice } from './mock-exams-grading.lib'

let catalog: StudyCatalog
let exams: MockExam[]

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  exams = buildDemoMockExams(catalog)
})

function courseNamed(name: string): Course {
  const course = catalog.courses.find((item) => item.name === name)
  if (!course) throw new Error(`curso ${name} ausente`)
  return course
}

function firstExamOf(course: Course): Question[] {
  const exam = exams.find((item) => item.courseId === course.id)
  if (!exam) throw new Error('simulado ausente')
  return exam.questionIds.map((id) => {
    const question = catalog.questions.find((item) => item.id === id)
    if (!question) throw new Error('questão ausente')
    return question
  })
}

/** Marca certa onde `right` diz, errada nas outras (ou em branco). */
function mark(
  questions: readonly Question[],
  right: (question: Question) => boolean,
  otherwise: 'wrong' | 'blank' = 'wrong',
): GradedChoice[] {
  return questions.map((question) => ({
    question,
    choiceIndex: right(question)
      ? question.correctIndex
      : otherwise === 'blank'
        ? null
        : (question.correctIndex + 1) % question.alternatives.length,
  }))
}

describe('gradeAttempt em Angra (percentual e mínimos por área)', () => {
  it('soma os grupos numa linha, com as partes, e aprova a prova inteira toda certa', () => {
    const angra = courseNamed('GCM de Angra dos Reis')
    const result = gradeAttempt(
      angra,
      mark(firstExamOf(angra), () => true),
    )

    expect(result.complete).toBe(true)
    expect(result.missingSections).toEqual([])
    expect(result.points).toBe(80)
    expect(result.maxPoints).toBe(80)
    expect(result.lines.map((line) => line.name)).toEqual([
      'Língua Portuguesa',
      'Raciocínio Lógico-Matemático',
      'Direito Administrativo e Constitucional',
      'Noções de Informática',
      'Conhecimentos Específicos',
    ])
    const specific = result.lines[4]
    expect(specific).toMatchObject({ weight: 2, questionCount: 20, points: 40, minimum: 2 })
    expect(specific.parts).toHaveLength(3)
    expect(result.lines[0].parts).toEqual([])
    expect(result.verdict).toBe('passed')
    expect(result.noticeItem).toBe('14.6')
  })

  it('elimina quem fica abaixo do mínimo de uma área, mesmo com o percentual', () => {
    const angra = courseNamed('GCM de Angra dos Reis')
    const result = gradeAttempt(
      angra,
      mark(firstExamOf(angra), (question) => sectionOf(angra, question)?.area === 'gerais'),
    )

    expect(result.points).toBe(40)
    expect(result.conditions).toEqual([
      { kind: 'percent', percent: 50, required: 40, achieved: true },
      {
        kind: 'line-minimum',
        minimum: 1,
        lines: [
          'Língua Portuguesa',
          'Raciocínio Lógico-Matemático',
          'Direito Administrativo e Constitucional',
          'Noções de Informática',
        ],
        failing: [],
        achieved: true,
      },
      {
        kind: 'line-minimum',
        minimum: 2,
        lines: ['Conhecimentos Específicos'],
        failing: ['Conhecimentos Específicos'],
        achieved: false,
      },
    ])
    expect(result.verdict).toBe('failed')
  })

  it('conta a questão em branco como errada', () => {
    const angra = courseNamed('GCM de Angra dos Reis')
    const result = gradeAttempt(
      angra,
      mark(firstExamOf(angra), () => false, 'blank'),
    )

    expect(result.blankCount).toBe(60)
    expect(result.correctCount).toBe(0)
    expect(result.points).toBe(0)
    expect(result.verdict).toBe('failed')
  })
})

describe('gradeAttempt em São Gonçalo (mínimo de pontos e zerar disciplina)', () => {
  it('sem a prova inteira, o mínimo é proporcional e o resultado fica sem veredito', () => {
    const sg = courseNamed('GM de São Gonçalo')
    const questions = firstExamOf(sg)
    const result = gradeAttempt(
      sg,
      mark(questions, () => true),
    )

    expect(result.complete).toBe(false)
    expect(result.missingSections.length).toBeGreaterThan(0)
    expect(result.maxPoints).toBeLessThan(100)
    const points = result.conditions.find((condition) => condition.kind === 'points')
    expect(points).toEqual({
      kind: 'points',
      required: (50 * result.maxPoints) / 100,
      achieved: true,
    })
    expect(result.lines.find((line) => line.name === 'Noções de Direito')?.parts.length).toBe(4)
    expect(result.verdict).toBe('inconclusive')
  })

  it('zerar uma disciplina elimina (mínimo de 1 ponto quando o edital não diz)', () => {
    const sg = courseNamed('GM de São Gonçalo')
    const result = gradeAttempt(
      sg,
      mark(firstExamOf(sg), (question) => sectionOf(sg, question)?.name !== 'Informática'),
    )

    const minimum = result.conditions.find((condition) => condition.kind === 'line-minimum')
    expect(minimum).toMatchObject({ minimum: 1, failing: ['Informática'], achieved: false })
    expect(result.verdict).toBe('failed')
  })
})

describe('curso sem corte', () => {
  it('mostra só a nota', () => {
    const free = courseNamed('Raciocínio Lógico e Informática')
    const result = gradeAttempt(
      free,
      mark(firstExamOf(free), () => true),
    )

    expect(result.conditions).toEqual([])
    expect(result.verdict).toBeNull()
    expect(result.lines.every((line) => line.minimum === null)).toBe(true)
  })
})

describe('composição e veredito', () => {
  it('diz quantas questões cada seção tem no simulado e na prova', () => {
    const angra = courseNamed('GCM de Angra dos Reis')
    const composition = buildComposition(angra, firstExamOf(angra))

    expect(composition.map((line) => [line.questionCount, line.examQuestions])).toEqual(
      angra.syllabus.map((section) => [section.examQuestions, section.examQuestions]),
    )
    expect(isComplete(angra, composition)).toBe(true)
    expect(isComplete(angra, composition.slice(1))).toBe(false)
  })

  it('põe a questão em vários assuntos na seção do assunto principal (Simulados, §3.1)', () => {
    const angra = courseNamed('GCM de Angra dos Reis')
    const [portuguese, , , constitutional] = angra.syllabus
    const question = catalog.questions.find(
      (item) => item.topicIds[0] === constitutional.topics[0].topicId,
    ) as Question
    const crossed = { ...question, topicIds: [question.topicIds[0], portuguese.topics[0].topicId] }

    expect(sectionOf(angra, crossed)?.id).toBe(constitutional.id)
  })

  it('aprova só com todas as condições e a prova inteira', () => {
    const ok = { kind: 'points' as const, required: 1, achieved: true }
    const bad = { ...ok, achieved: false }
    expect(verdictOf([ok], true, true)).toBe('passed')
    expect(verdictOf([ok], false, true)).toBe('inconclusive')
    expect(verdictOf([ok, bad], true, true)).toBe('failed')
    expect(verdictOf([], true, false)).toBeNull()
  })
})
