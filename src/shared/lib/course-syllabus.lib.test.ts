import { describe, expect, it } from 'vitest'

// Lib
import {
  buildDisciplineScheme,
  groupTopicsByDiscipline,
  itemDisciplineOf,
} from './course-syllabus.lib'
import type { SyllabusCatalog } from './course-syllabus.lib'

// Types
import type { Course, SyllabusSection, Topic } from '#/shared/types/study-catalog.types'

/*
  Uma classificação pequena, como a da amostra: a Tortura é de Direitos
  Humanos no sistema; o edital de "sg" a põe em Legislação Extravagante, e o
  de "angra", em Direitos Humanos (regras de cursos e recorte, §5.18).
*/
const topic = (
  id: string,
  disciplineId: string,
  parentId: string | null,
  order: number,
): Topic => ({
  id,
  disciplineId,
  parentId,
  name: id,
  order,
})

const section = (id: string, name: string, order: number, topicIds: string[]): SyllabusSection => ({
  id,
  name,
  shortName: `${name} (curto)`,
  group: null,
  area: null,
  examQuestions: 5,
  weight: 1,
  order,
  topics: topicIds.map((topicId) => ({ topicId, articles: null })),
})

const course = (id: string, syllabus: SyllabusSection[]): Course =>
  ({ id, syllabus }) as unknown as Course

const CATALOG: SyllabusCatalog = {
  disciplines: [
    { id: 'pt', name: 'Língua Portuguesa', shortName: 'Português', order: 1 },
    { id: 'dh', name: 'Direitos Humanos', shortName: 'Direitos Humanos', order: 7 },
    { id: 'extra', name: 'Legislação Extravagante', shortName: 'Extravagante', order: 10 },
  ],
  topics: [
    topic('crase', 'pt', null, 3),
    topic('crase-obrigatoria', 'pt', 'crase', 1),
    topic('crase-proibida', 'pt', 'crase', 2),
    topic('leitura', 'pt', null, 1),
    topic('tortura', 'dh', null, 1),
    topic('crimes-tortura', 'dh', 'tortura', 1),
    topic('uso-forca', 'dh', null, 2),
    topic('abuso', 'extra', null, 1),
    topic('armas', 'extra', null, 2),
  ],
  courses: [
    course('sg', [
      // A ordem do edital: Extravagante antes de Português, e as armas antes da Tortura.
      section('sg-pt', 'Língua Portuguesa', 2, ['crase', 'leitura']),
      section('sg-extra', 'Legislação Extravagante', 1, ['abuso', 'armas', 'tortura']),
    ]),
    course('angra', [
      section('angra-pt', 'Língua Portuguesa', 1, ['leitura', 'crase']),
      section('angra-dh', 'Direitos Humanos', 2, ['tortura', 'uso-forca']),
      section('angra-extra', 'Legislação Extravagante', 3, ['abuso', 'armas']),
    ]),
  ],
}

describe('buildDisciplineScheme: com curso, a seção do edital (§5.18)', () => {
  it('em São Gonçalo, a Tortura é de Legislação Extravagante, com o nome e a ordem do edital', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    expect(scheme.courseId).toBe('sg')
    expect(scheme.disciplineOf('tortura')).toEqual({
      id: 'sg-extra',
      name: 'Legislação Extravagante',
      shortName: 'Legislação Extravagante (curto)',
      order: 1,
      outOfSyllabus: false,
    })
    expect(scheme.disciplineOf('crase')?.order).toBe(2)
  })

  it('em Angra, a mesma Tortura é de Direitos Humanos', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'angra')
    expect(scheme.disciplineOf('tortura')?.id).toBe('angra-dh')
    expect(scheme.disciplineOf('tortura')?.name).toBe('Direitos Humanos')
  })

  it('o subassunto segue o assunto pai', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    expect(scheme.disciplineOf('crimes-tortura')?.id).toBe('sg-extra')
    expect(scheme.isInSyllabus('crimes-tortura')).toBe(true)
  })

  it('o assunto que o edital não cobre fica na disciplina do sistema, depois das seções', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    expect(scheme.isInSyllabus('uso-forca')).toBe(false)
    expect(scheme.disciplineOf('uso-forca')).toEqual({
      id: 'dh',
      name: 'Direitos Humanos',
      shortName: 'Direitos Humanos',
      order: 2 + 7,
      outOfSyllabus: true,
    })
  })

  it('o assunto que o catálogo não tem não tem disciplina', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    expect(scheme.disciplineOf('nenhum')).toBeNull()
    expect(scheme.isInSyllabus('nenhum')).toBe(false)
  })

  it('as disciplinas da questão saem dos assuntos, sem repetir, a do principal primeiro', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    expect(
      scheme.questionDisciplineIds({ topicIds: ['tortura', 'crase', 'abuso'], subtopicIds: [] }),
    ).toEqual(['sg-extra', 'sg-pt'])
    expect(
      scheme.questionDisciplineIds({ topicIds: ['uso-forca', 'nenhum'], subtopicIds: [] }),
    ).toEqual(['dh'])
  })

  it('os assuntos seguem a ordem das seções e, em cada uma, a do edital', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    const ids = ['leitura', 'crase-proibida', 'tortura', 'crase', 'armas', 'crase-obrigatoria']
    expect([...ids].sort(scheme.compareTopics)).toEqual([
      'armas',
      'tortura',
      'crase',
      'crase-obrigatoria',
      'crase-proibida',
      'leitura',
    ])
  })

  it('o assunto que o catálogo não tem vai para o fim, numa ordem fixa', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    const ids = ['zz-sumiu', 'leitura', 'aa-sumiu', 'armas']
    expect([...ids].sort(scheme.compareTopics)).toEqual([
      'armas',
      'leitura',
      'aa-sumiu',
      'zz-sumiu',
    ])
  })

  it('o edital que lista um subassunto cobre o assunto pai e os irmãos dele', () => {
    const catalog: SyllabusCatalog = {
      ...CATALOG,
      courses: [course('sub', [section('sub-pt', 'Português', 1, ['crase-proibida'])])],
    }
    const scheme = buildDisciplineScheme(catalog, 'sub')
    expect(scheme.isInSyllabus('crase-proibida')).toBe(true)
    expect(scheme.isInSyllabus('crase')).toBe(true)
    expect(scheme.disciplineOf('crase-obrigatoria')?.id).toBe('sub-pt')
  })
})

describe('buildDisciplineScheme: sem curso, a disciplina do sistema', () => {
  it('vale a classificação, na ordem dela, e tudo está "no edital"', () => {
    const scheme = buildDisciplineScheme(CATALOG, null)
    expect(scheme.courseId).toBeNull()
    expect(scheme.disciplineOf('tortura')).toEqual({
      id: 'dh',
      name: 'Direitos Humanos',
      shortName: 'Direitos Humanos',
      order: 7,
      outOfSyllabus: false,
    })
    expect(scheme.isInSyllabus('uso-forca')).toBe(true)
    expect(['crase', 'leitura'].sort(scheme.compareTopics)).toEqual(['leitura', 'crase'])
  })

  it('um curso que não existe vale como sem curso', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'curso-que-saiu')
    expect(scheme.courseId).toBeNull()
    expect(scheme.disciplineOf('tortura')?.id).toBe('dh')
  })
})

describe('itemDisciplineOf (regras de Quiz, §2.8)', () => {
  it('com curso, a seção do assunto principal; fora do edital, a disciplina do sistema do item', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    expect(itemDisciplineOf(scheme, { disciplineId: 'dh', topicIds: ['tortura'] })?.id).toBe(
      'sg-extra',
    )
    expect(itemDisciplineOf(scheme, { disciplineId: 'pt', topicIds: ['uso-forca'] })).toEqual({
      id: 'pt',
      name: 'Língua Portuguesa',
      shortName: 'Português',
      order: 2 + 1,
      outOfSyllabus: true,
    })
    expect(
      itemDisciplineOf(scheme, { disciplineId: 'nenhuma', topicIds: ['uso-forca'] }),
    ).toBeNull()
  })

  it('sem curso, a disciplina do sistema do item, mesmo que o assunto seja de outra', () => {
    const scheme = buildDisciplineScheme(CATALOG, null)
    expect(itemDisciplineOf(scheme, { disciplineId: 'extra', topicIds: ['tortura'] })).toEqual({
      id: 'extra',
      name: 'Legislação Extravagante',
      shortName: 'Extravagante',
      order: 10,
      outOfSyllabus: false,
    })
    expect(itemDisciplineOf(scheme, { disciplineId: 'pt', topicIds: [] })?.id).toBe('pt')
  })
})

describe('groupTopicsByDiscipline', () => {
  it('agrupa os assuntos pelas disciplinas da tela, na ordem dela', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'sg')
    const groups = groupTopicsByDiscipline(scheme, ['leitura', 'tortura', 'uso-forca', 'abuso'])
    expect(groups.map((group) => [group.discipline.id, group.topicIds])).toEqual([
      ['sg-extra', ['abuso', 'tortura']],
      ['sg-pt', ['leitura']],
      ['dh', ['uso-forca']],
    ])
  })

  it('sem assunto, sem disciplina; o assunto desconhecido não entra', () => {
    const scheme = buildDisciplineScheme(CATALOG, 'angra')
    expect(groupTopicsByDiscipline(scheme, [])).toEqual([])
    expect(groupTopicsByDiscipline(scheme, ['nenhum'])).toEqual([])
  })
})
