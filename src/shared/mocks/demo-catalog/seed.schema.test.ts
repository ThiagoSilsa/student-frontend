import { readdirSync, statSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'

import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { courseSchema } from '#/shared/schemas/study-catalog.schema'

import { parseStudyCatalog, readRawSeed } from './demo-catalog.lib'

/*
  A amostra gerada (ADR 0002, decisão 5) passa no contrato e é coerente: toda
  referência aponta para algo que existe, e ela cabe no teto do plano.
  Rodar o gerador de novo e esquecer um assunto ou um curso deixa este teste
  vermelho, em vez de deixar a tela vazia.
*/

const SEED_DIR = 'src/shared/mocks/seed'

/** Teto da amostra inteira (plano, F2). */
const MAX_SEED_BYTES = 1.5 * 1024 * 1024

let catalog: StudyCatalog

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
})

describe('amostra da demonstração', () => {
  it('cabe no teto de 1,5 MB', () => {
    const total = readdirSync(SEED_DIR)
      .filter((file) => file.endsWith('.json'))
      .reduce((sum, file) => sum + statSync(`${SEED_DIR}/${file}`).size, 0)

    expect(total).toBeLessThan(MAX_SEED_BYTES)
  })

  it('tem o tamanho combinado: ~300 questões, 30 resumos, 4 quizzes e ~150 flashcards', () => {
    expect(catalog.questions.length).toBeGreaterThanOrEqual(250)
    expect(catalog.summaries).toHaveLength(30)
    expect(catalog.quizzes).toHaveLength(4)
    expect(catalog.flashcards.length).toBeGreaterThanOrEqual(120)
    expect(catalog.mindMaps.length).toBeGreaterThan(0)
  })

  it('não repete id em nenhuma parte', () => {
    const ids = [
      ...catalog.disciplines,
      ...catalog.topics,
      ...catalog.courses,
      ...catalog.questions,
      ...catalog.summaries,
      ...catalog.mindMaps,
      ...catalog.quizzes,
      ...catalog.flashcards,
    ].map((item) => item.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('numera as questões em sequência a partir de 100001 (regras, §6.1)', () => {
    const codes = catalog.questions.map((question) => question.code)

    expect(codes).toEqual(codes.map((_, index) => 100001 + index))
  })

  it('aponta só para disciplinas, assuntos e cursos que existem', () => {
    const disciplineIds = new Set(catalog.disciplines.map((discipline) => discipline.id))
    const topicIds = new Set(catalog.topics.map((topic) => topic.id))
    const courseIds = new Set(catalog.courses.map((course) => course.id))
    const content = [...catalog.summaries, ...catalog.mindMaps, ...catalog.flashcards]

    expect(catalog.topics.every((topic) => disciplineIds.has(topic.disciplineId))).toBe(true)
    expect(
      catalog.topics.every((topic) => topic.parentId === null || topicIds.has(topic.parentId)),
    ).toBe(true)
    expect(content.every((item) => topicIds.has(item.topicId))).toBe(true)
    expect(
      catalog.questions.every((question) =>
        [...question.topicIds, ...question.subtopicIds].every((id) => topicIds.has(id)),
      ),
    ).toBe(true)
    expect(
      [...content, ...catalog.questions, ...catalog.quizzes].every((item) =>
        item.courseIds.every((courseId) => courseIds.has(courseId)),
      ),
    ).toBe(true)
    expect(
      catalog.courses.every((course) =>
        course.syllabus.every((section) =>
          section.topics.every((topic) => topicIds.has(topic.topicId)),
        ),
      ),
    ).toBe(true)
  })

  it('mostra a regra global × curso: há questões nos dois concursos', () => {
    const shared = catalog.questions.filter((question) => question.courseIds.length > 1)

    expect(shared.length).toBeGreaterThan(50)
  })

  it('tem questões de prova anterior, com banca e ano (regras, §6.2)', () => {
    const pastExams = catalog.questions.filter((question) => question.origin === 'past_exam')

    expect(pastExams.length).toBeGreaterThan(20)
    expect(pastExams.every((question) => question.board && question.year)).toBe(true)
  })

  it('tem um curso sem quiz e um quiz em dois cursos (regras, §7.1 e §7.2)', () => {
    const withoutQuiz = catalog.courses.filter(
      (course) => !catalog.quizzes.some((quiz) => quiz.courseIds.includes(course.id)),
    )

    expect(withoutQuiz.map((course) => course.kind)).toEqual(['free'])
    expect(catalog.quizzes.some((quiz) => quiz.courseIds.length > 1)).toBe(true)
  })

  it('equilibra a dificuldade em cada assunto', () => {
    const byTopic = new Map<string, Set<string>>()
    for (const question of catalog.questions) {
      const [main] = question.topicIds
      byTopic.set(main, (byTopic.get(main) ?? new Set()).add(question.difficulty))
    }

    expect([...byTopic.values()].every((levels) => levels.size === 3)).toBe(true)
  })
})

describe('questão em vários assuntos (regras de cursos e recorte, §4.4 e §7.5)', () => {
  /** A classificação por id. */
  const topicOf = (id: string) => catalog.topics.find((topic) => topic.id === id)

  it('lista assuntos e subassuntos nos lugares certos', () => {
    for (const question of catalog.questions) {
      expect(question.topicIds.every((id) => topicOf(id)?.parentId === null)).toBe(true)
      expect(
        question.subtopicIds.every((id) => question.topicIds.includes(topicOf(id)?.parentId ?? '')),
      ).toBe(true)
    }
  })

  it('dá a toda questão um subassunto do assunto principal, o primeiro da lista', () => {
    expect(
      catalog.questions.every(
        (question) => topicOf(question.subtopicIds[0])?.parentId === question.topicIds[0],
      ),
    ).toBe(true)
  })

  it('tem as quatro questões de Português com dois assuntos, numa disciplina só', () => {
    const multi = catalog.questions.filter((question) => question.topicIds.length > 1)
    const disciplinesOf = (topicIds: string[]) =>
      new Set(topicIds.map((id) => topicOf(id)?.disciplineId))

    expect(multi.map((question) => question.code)).toEqual([100013, 100017, 100032, 100039])
    expect(multi.every((question) => question.topicIds.length === 2)).toBe(true)
    expect(multi.every((question) => question.subtopicIds.length === 2)).toBe(true)
    expect(multi.every((question) => disciplinesOf(question.topicIds).size === 1)).toBe(true)
  })

  it('põe o assunto a mais no edital de todos os cursos da questão', () => {
    for (const question of catalog.questions) {
      for (const courseId of question.courseIds) {
        const course = catalog.courses.find((item) => item.id === courseId)
        const covered = new Set(
          course?.syllabus.flatMap((section) => section.topics.map((topic) => topic.topicId)),
        )
        expect(question.topicIds.every((id) => covered.has(id))).toBe(true)
      }
    }
  })
})

describe('disciplinas da amostra (regras de cursos e recorte, §4.3)', () => {
  /** O nome da disciplina do assunto cujo nome começa pelo prefixo. */
  function disciplineOf(topicPrefix: string): string | undefined {
    const topic = catalog.topics.find((item) => item.name.startsWith(topicPrefix))
    return catalog.disciplines.find((item) => item.id === topic?.disciplineId)?.name
  }

  it('põe o SUSP e o Estatuto Geral das Guardas na Legislação da Guarda', () => {
    expect(disciplineOf('Lei 13.675/2018')).toBe('Legislação da Guarda')
    expect(disciplineOf('Lei 13.022/2014')).toBe('Legislação da Guarda')
  })

  it('separa Direito Penal de Direito Processual Penal', () => {
    expect(disciplineOf('CP, arts. 13')).toBe('Direito Penal')
    expect(disciplineOf('CPP, arts. 4º')).toBe('Direito Processual Penal')
  })
})

describe('dados dos concursos (regras de cursos e recorte, §2.4 e §7.6)', () => {
  const byShortName = (shortName: string) =>
    catalog.courses.find((course) => course.shortName === shortName)

  it('traz Angra com a prova de 24/01/2027, a banca IDIB e o cronograma do edital', () => {
    const angra = byShortName('GCM Angra')

    expect(angra).toMatchObject({
      board: 'IDIB',
      examDate: '2027-01-24',
      examPostponed: false,
      vacancies: { immediate: 200, reserve: 250 },
      salaryCents: 387227,
      schedule: {
        authorizedOn: null,
        noticePublishedOn: '2026-11-18',
        registrationStart: '2026-11-18',
        registrationEnd: '2026-12-21',
      },
    })
  })

  it('traz São Gonçalo com a prova adiada e sem data', () => {
    const saoGoncalo = byShortName('GM São Gonçalo')

    expect(saoGoncalo?.examDate).toBeNull()
    expect(saoGoncalo?.examPostponed).toBe(true)
    expect(saoGoncalo?.schedule.registrationEnd).toBe('2026-11-18')
  })

  it('deixa o curso livre sem nenhum dado de concurso', () => {
    const free = catalog.courses.find((course) => course.kind === 'free')

    expect(free).toMatchObject({
      organization: null,
      vacancies: null,
      salaryCents: null,
      examPostponed: false,
      schedule: {
        authorizedOn: null,
        noticePublishedOn: null,
        registrationStart: null,
        registrationEnd: null,
      },
    })
  })

  it('aceita um curso sem os campos novos, com os padrões vazios', () => {
    const {
      organization: _organization,
      vacancies: _vacancies,
      salaryCents: _salary,
      examPostponed: _postponed,
      schedule: _schedule,
      ...older
    } = catalog.courses[0]

    expect(courseSchema.parse(older)).toMatchObject({
      organization: null,
      vacancies: null,
      salaryCents: null,
      examPostponed: false,
      schedule: { noticePublishedOn: null, registrationEnd: null },
    })
  })

  it('recusa inscrições que terminam antes de começar', () => {
    const [course] = catalog.courses
    const result = courseSchema.safeParse({
      ...course,
      schedule: {
        ...course.schedule,
        registrationStart: '2026-12-21',
        registrationEnd: '2026-11-18',
      },
    })

    expect(result.success).toBe(false)
  })
})
