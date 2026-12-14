import { beforeAll, describe, expect, it } from 'vitest'

// Types
import type { TFunction } from 'i18next'
import type { SidebarItem } from '../types/sidebar.type'

// Config
import { searchOverrides } from '../config/search-overrides'

// Lib
import { buildSearchIndex } from './search-sidebar-index'
import { searchPages } from './search-sidebar'

// i18n
import i18next from 'i18next'
import en from '../i18n/en.json'
import pt from '../i18n/pt.json'

/*
  O `t` dublado devolve a própria chave e não enxerga as listas, então a busca
  roda sobre os catálogos de verdade, nos dois idiomas.
*/
const i18n = i18next.createInstance()
let tPt: TFunction
let tEn: TFunction

beforeAll(async () => {
  await i18n.init({
    resources: { pt: { mainLayout: pt }, en: { mainLayout: en } },
    lng: 'pt',
    ns: ['mainLayout'],
    defaultNS: 'mainLayout',
  })
  tPt = i18n.getFixedT('pt', 'mainLayout')
  tEn = i18n.getFixedT('en', 'mainLayout')
})

const Icon = () => null

const items: SidebarItem[] = [
  { label: 'sidebar.items.home', icon: Icon, path: '/home' },
  { label: 'sidebar.items.notebooks', icon: Icon, path: '/notebooks' },
  { label: 'sidebar.items.mock-exams', icon: Icon, path: '/mock-exams' },
  { label: 'sidebar.items.ranking', icon: Icon, path: '/ranking' },
]

const index = buildSearchIndex(items)

function paths(query: string, t: TFunction) {
  return searchPages(query, index, t).map((result) => result.path)
}

describe('searchPages', () => {
  it('acha a página pela palavra-chave do idioma da tela', () => {
    expect(paths('prova', tPt)).toEqual(['/mock-exams'])
    expect(paths('timer', tEn)).toEqual(['/mock-exams'])
  })

  it('não acha a página pela palavra-chave do outro idioma', () => {
    expect(paths('timer', tPt)).toEqual([])
    expect(paths('prova', tEn)).toEqual([])
  })

  it('ignora os acentos e as maiúsculas da busca e do texto', () => {
    expect(paths('cronometro', tPt)).toEqual(['/mock-exams'])
    expect(paths('INÍCIO', tPt)).toEqual(['/home'])
    expect(paths('inicio', tPt)).toEqual(['/home'])
  })

  it('ordena pelo peso do rótulo, da descrição e das palavras-chave', () => {
    // Ranking: descrição e palavra-chave; Cadernos: só a descrição.
    expect(paths('semana', tPt)).toEqual(['/ranking', '/notebooks'])
  })

  it('desempata pelo rótulo traduzido', () => {
    // Só a descrição nos dois: Ranking antes de Simulados.
    expect(paths('do curso', tPt)).toEqual(['/ranking', '/mock-exams'])
  })

  it('não acha nada pela palavra-chave cuja lista falta no catálogo', () => {
    const [home] = index
    const missing = [{ ...home, keywords: 'sidebar.items.missing-keywords' }]

    expect(searchPages('missing', missing, tPt)).toEqual([])
  })

  it('não busca com o termo vazio ou só de espaços', () => {
    expect(paths('', tPt)).toEqual([])
    expect(paths('   ', tPt)).toEqual([])
  })
})

/*
  A paridade do `i18n-keys.test.ts` acusa a lista que falta num idioma; esta
  acusa a que falta nos dois, como a chave digitada errado no searchOverrides.
*/
describe('searchOverrides', () => {
  it('tem a descrição e uma lista de palavras-chave em pt e en para cada item', () => {
    const overrides = Object.entries(searchOverrides)

    // Sem isto, um mapa vazio passaria sem olhar.
    expect(overrides.length).toBeGreaterThan(0)

    for (const [label, { description, keywords }] of overrides) {
      for (const [language, t] of [
        ['pt', tPt],
        ['en', tEn],
      ] as const) {
        expect(i18n.exists(description!, { lng: language }), `${language} de ${label}`).toBe(true)

        const list: unknown = t(keywords!, { returnObjects: true })

        expect(Array.isArray(list) && list.length > 0, `${language} de ${keywords}`).toBe(true)
      }
    }
  })
})
