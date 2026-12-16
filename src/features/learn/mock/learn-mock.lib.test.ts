import { beforeAll, describe, expect, it } from 'vitest'

import { parseStudyCatalog, readRawSeed } from '#/shared/mocks/demo-world'
import { summaryViewSchema } from '#/shared/schemas/summary-content.schema'
import type { StudyCatalog, Summary } from '#/shared/types/study-catalog.types'

import {
  learnIndexSchema,
  learnSearchResultSchema,
  learnTopicViewSchema,
} from '../schemas/learn.schema'
import {
  LEARN_SEARCH_MAX_POINTS,
  buildLearnIndex,
  buildSummaryView,
  buildTopicView,
  countSummaryPoints,
  courseMaterial,
  latestSummaryReviews,
  searchSummaries,
  summaryPractice,
} from './learn-mock.lib'

let catalog: StudyCatalog
let angra: string
let freeCourse: string
let first: Summary

beforeAll(async () => {
  catalog = parseStudyCatalog(await readRawSeed())
  angra = catalog.courses.find((course) => course.kind === 'contest')?.id ?? ''
  freeCourse = catalog.courses.find((course) => course.kind === 'free')?.id ?? ''
  first = courseMaterial(catalog, angra).summaries[0]
})

const at = (minutes: number) => new Date(Date.UTC(2026, 11, 10, 12, minutes)).toISOString()

describe('latestSummaryReviews (regras de Aprendizado, §5.2)', () => {
  it('vale o último registro de cada resumo, em qualquer ordem', () => {
    const latest = latestSummaryReviews([
      { summaryId: 'a', reviewedAt: at(2), reviewed: false },
      { summaryId: 'a', reviewedAt: at(1), reviewed: true },
      { summaryId: 'b', reviewedAt: at(1), reviewed: true },
    ])
    expect(latest.get('a')).toEqual({ reviewed: false, reviewedAt: at(2) })
    expect(latest.get('b')).toEqual({ reviewed: true, reviewedAt: at(1) })
    expect(latestSummaryReviews([]).size).toBe(0)
  })
})

describe('buildLearnIndex (§2.2)', () => {
  it('lista os assuntos do curso por disciplina, com os revisados', () => {
    const index = buildLearnIndex(catalog, angra, [
      { summaryId: first.id, reviewedAt: at(1), reviewed: true },
    ])
    expect(learnIndexSchema.parse(index)).toEqual(index)
    const topics = index.disciplines.flatMap((discipline) => discipline.topics)
    expect(topics.reduce((sum, topic) => sum + topic.summaryCount, 0)).toBe(29)
    expect(topics.reduce((sum, topic) => sum + topic.reviewedCount, 0)).toBe(1)
    expect(topics.some((topic) => topic.hasMindMap)).toBe(true)
  })

  it('sem curso, mostra o material de todo o catálogo (§2.6, D57)', () => {
    const index = buildLearnIndex(catalog, null, [])
    const topics = index.disciplines.flatMap((discipline) => discipline.topics)
    expect(index.courseId).toBeNull()
    expect(topics.reduce((sum, topic) => sum + topic.summaryCount, 0)).toBe(
      catalog.summaries.filter((summary) => summary.courseIds.length > 0).length,
    )
  })

  it('o curso livre só mostra o material dele', () => {
    const index = buildLearnIndex(catalog, freeCourse, [])
    const topics = index.disciplines.flatMap((discipline) => discipline.topics)
    expect(topics.reduce((sum, topic) => sum + topic.summaryCount, 0)).toBe(6)
  })
})

describe('as disciplinas do edital (§2.8; cursos e recorte, §5.18)', () => {
  const courseNamed = (shortName: string) =>
    catalog.courses.find((course) => course.shortName === shortName)?.id ?? ''
  const tortura = () => catalog.topics.find((topic) => topic.name.startsWith('Lei 9.455'))?.id ?? ''
  const disciplineWith = (index: ReturnType<typeof buildLearnIndex>, topicId: string) =>
    index.disciplines.find((discipline) => discipline.topics.some((topic) => topic.id === topicId))

  it('em São Gonçalo, não há Direitos Humanos, e a Tortura fica em Legislação Extravagante', () => {
    const sg = courseNamed('GM São Gonçalo')
    const index = buildLearnIndex(catalog, sg, [])
    const names = index.disciplines.map((discipline) => discipline.name)
    expect(names).not.toContain('Direitos Humanos')
    expect(names).toContain('Conhecimentos Específicos')
    expect(names).toContain('Informática')
    expect(disciplineWith(index, tortura())?.name).toBe('Legislação Extravagante')
  })

  it('em Angra, a Tortura fica em Direitos Humanos', () => {
    const index = buildLearnIndex(catalog, angra, [])
    expect(disciplineWith(index, tortura())?.name).toBe('Direitos Humanos')
  })

  it('as disciplinas são as seções do edital, na ordem dele, e os assuntos também', () => {
    const sg = catalog.courses.find((course) => course.shortName === 'GM São Gonçalo')
    if (!sg) throw new Error('a amostra precisa de São Gonçalo')
    const index = buildLearnIndex(catalog, sg.id, [])
    const sections = new Map(sg.syllabus.map((section) => [section.id, section]))
    expect(index.disciplines.every((discipline) => sections.has(discipline.id))).toBe(true)
    const orders = index.disciplines.map((discipline) => sections.get(discipline.id)?.order ?? 0)
    expect(orders).toEqual([...orders].sort((a, b) => a - b))
    for (const discipline of index.disciplines) {
      const listed = sections.get(discipline.id)?.topics.map((topic) => topic.topicId) ?? []
      const positions = discipline.topics.map((topic) => listed.indexOf(topic.id))
      expect(positions.every((position) => position >= 0)).toBe(true)
      expect(positions).toEqual([...positions].sort((a, b) => a - b))
    }
  })

  it('o assunto aberto, a busca e a janela do resumo dizem a disciplina do edital', () => {
    const sg = courseNamed('GM São Gonçalo')
    const summary = catalog.summaries.find(
      (item) => item.topicId === tortura() && item.courseIds.includes(sg),
    )
    if (!summary) throw new Error('a amostra precisa de um resumo da Tortura em São Gonçalo')
    expect(buildTopicView(catalog, sg, tortura(), [])?.disciplineName).toBe(
      'Legislação Extravagante',
    )
    expect(buildTopicView(catalog, angra, tortura(), [])?.disciplineName).toBe('Direitos Humanos')
    expect(buildSummaryView(catalog, summary.id, [sg], sg)?.disciplineName).toBe(
      'Legislação Extravagante',
    )
    // Sem o curso na consulta, a disciplina do sistema.
    expect(buildSummaryView(catalog, summary.id, [sg])?.disciplineName).toBe('Direitos Humanos')
  })

  it('a busca traz os resumos na ordem da lista do edital', () => {
    const sg = courseNamed('GM São Gonçalo')
    const index = buildLearnIndex(catalog, sg, [])
    const listOrder = index.disciplines.flatMap((discipline) =>
      discipline.topics.map((topic) => topic.id),
    )
    const result = searchSummaries(catalog, sg, 'art')
    const positions = result.groups.map((group) => listOrder.indexOf(group.topicId))
    expect(positions.length).toBeGreaterThan(1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })
})

describe('buildTopicView (§3, §4 e §6)', () => {
  it('traz os resumos inteiros, o revisado, o treino e o mapa com os resumos dos ramos', () => {
    const view = buildTopicView(catalog, angra, first.topicId, [
      { summaryId: first.id, reviewedAt: at(1), reviewed: true },
    ])
    expect(view).not.toBeNull()
    expect(learnTopicViewSchema.parse(view)).toEqual(view)
    expect(view?.summaries[0]).toMatchObject({
      id: first.id,
      review: { reviewedAt: at(1) },
      pointCount: countSummaryPoints(first),
    })
    expect(view?.mindMap?.branches.some((branch) => branch.summaryId === first.id)).toBe(true)
  })

  it('desmarcado não está revisado', () => {
    const view = buildTopicView(catalog, angra, first.topicId, [
      { summaryId: first.id, reviewedAt: at(1), reviewed: true },
      { summaryId: first.id, reviewedAt: at(2), reviewed: false },
    ])
    expect(view?.summaries[0].review).toBeNull()
  })

  it('assunto sem material no curso dá nulo', () => {
    const outside = catalog.topics.find(
      (topic) =>
        topic.parentId === null &&
        !catalog.summaries.some((s) => s.topicId === topic.id && s.courseIds.includes(freeCourse)),
    )
    expect(buildTopicView(catalog, freeCourse, outside?.id ?? '', [])).toBeNull()
    expect(buildTopicView(catalog, angra, 'nada', [])).toBeNull()
  })
})

describe('summaryPractice sem curso (§2.6, D57)', () => {
  it('conta as questões do assunto em todo o catálogo', () => {
    const practice = summaryPractice(catalog, null, { ...first, subtopicId: null })
    const inTopic = catalog.questions.filter(
      (q) => q.topicIds.includes(first.topicId) && q.courseIds.length > 0,
    )
    expect(practice).toEqual({
      topicId: first.topicId,
      subtopicId: null,
      questionCount: inTopic.length,
    })
  })
})

describe('summaryPractice (§4)', () => {
  it('usa o subassunto quando ele tem questões no curso; senão, o assunto', () => {
    const practice = summaryPractice(catalog, angra, first)
    expect(practice.topicId).toBe(first.topicId)
    if (practice.subtopicId) {
      expect(practice.subtopicId).toBe(first.subtopicId)
    }
    expect(practice.questionCount).toBeGreaterThan(0)

    const withoutSubtopic = summaryPractice(catalog, angra, { ...first, subtopicId: null })
    const inTopic = catalog.questions.filter(
      (q) => q.topicIds.includes(first.topicId) && q.courseIds.includes(angra),
    )
    expect(withoutSubtopic).toEqual({
      topicId: first.topicId,
      subtopicId: null,
      questionCount: inTopic.length,
    })
  })

  it('conta a questão que tem o subassunto como segundo assunto (§4)', () => {
    const summary = catalog.summaries.find(
      (item) => item.title === 'Compreensão e interpretação',
    ) as Summary
    const codes = catalog.questions
      .filter(
        (question) =>
          summary.subtopicId !== null &&
          question.subtopicIds.includes(summary.subtopicId) &&
          question.courseIds.includes(angra),
      )
      .map((question) => question.code)

    expect(codes).toEqual(expect.arrayContaining([100013, 100032]))
    expect(summaryPractice(catalog, angra, summary)).toEqual({
      topicId: summary.topicId,
      subtopicId: summary.subtopicId,
      questionCount: codes.length,
    })
  })
})

describe('searchSummaries (§7)', () => {
  it('acha sem acento nem caixa, e ignora o negrito', () => {
    const result = searchSummaries(catalog, angra, 'COMPREENSAO')
    expect(learnSearchResultSchema.parse(result)).toEqual(result)
    expect(result.total).toBeGreaterThan(0)
    expect(result.groups[0].points.length).toBeGreaterThan(0)
  })

  it('para no limite de pontos e diz que há mais', () => {
    const result = searchSummaries(catalog, angra, 'de')
    const shown = result.groups.reduce((sum, group) => sum + group.points.length, 0)
    expect(result.total).toBeGreaterThan(LEARN_SEARCH_MAX_POINTS)
    expect(shown).toBe(LEARN_SEARCH_MAX_POINTS)
    expect(result.truncated).toBe(true)
  })

  it('sem resultado, nenhum grupo', () => {
    expect(searchSummaries(catalog, angra, 'xyzxyz')).toEqual({
      query: 'xyzxyz',
      total: 0,
      truncated: false,
      groups: [],
    })
  })
})

describe('buildSummaryView (§3.6)', () => {
  it('traz o corpo, o título, o assunto e a disciplina, dentro do contrato', () => {
    const view = buildSummaryView(catalog, first.id, [angra])
    expect(view).not.toBeNull()
    expect(summaryViewSchema.parse(view)).toEqual(view)
    expect(view).toMatchObject({ id: first.id, title: first.title, idea: first.idea })
    const topic = catalog.topics.find((item) => item.id === first.topicId)
    expect(view?.topicName).toBe(topic?.name)
  })

  it('recusa resumo fora dos cursos do aluno, ou que não existe', () => {
    const elsewhere = catalog.courses.find((course) => !first.courseIds.includes(course.id))
    expect(buildSummaryView(catalog, first.id, elsewhere ? [elsewhere.id] : [])).toBeNull()
    expect(buildSummaryView(catalog, '00000000-0000-4000-8000-000000000000', [angra])).toBeNull()
  })

  it('o aluno sem curso não lê resumo nenhum (§2.7, D65)', () => {
    expect(buildSummaryView(catalog, first.id, [])).toBeNull()
  })
})
