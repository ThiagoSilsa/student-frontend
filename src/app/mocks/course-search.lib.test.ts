import { describe, expect, it } from 'vitest'

import { searchCourses } from './course-search.lib'

import type { Course } from '#/shared/types/study-catalog.types'

function course(name: string, board: string | null = null, position: string | null = null) {
  return { id: name, name, shortName: name, board, position } as Course
}

const CATALOG = [
  course('GM de São Gonçalo', 'Selecon', 'Guarda Municipal de São Gonçalo'),
  course('GCM de Angra dos Reis', 'IDIB', 'Guarda Civil Municipal de Angra dos Reis'),
  course('Raciocínio Lógico e Informática'),
]

const names = (courses: Course[]) => courses.map((item) => item.name)

describe('searchCourses (regras de cursos e recorte, §5.9)', () => {
  it('devolve tudo em ordem alfabética sem busca', () => {
    expect(names(searchCourses(CATALOG, ''))).toEqual([
      'GCM de Angra dos Reis',
      'GM de São Gonçalo',
      'Raciocínio Lógico e Informática',
    ])
  })

  it('ignora maiúsculas e acentos e procura na banca e no cargo', () => {
    expect(names(searchCourses(CATALOG, 'sao goncalo'))).toEqual(['GM de São Gonçalo'])
    expect(searchCourses(CATALOG, 'idib')).toHaveLength(1)
    expect(searchCourses(CATALOG, 'guarda')).toHaveLength(2)
  })

  it('exige todas as palavras', () => {
    expect(searchCourses(CATALOG, 'guarda angra')).toHaveLength(1)
    expect(searchCourses(CATALOG, 'guarda informática')).toHaveLength(0)
  })
})
