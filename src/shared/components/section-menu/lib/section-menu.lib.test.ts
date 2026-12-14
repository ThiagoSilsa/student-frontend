import { describe, expect, it } from 'vitest'

// Lib
import {
  buildSectionMenu,
  filterSectionMenu,
  findActiveSection,
  sectionMenuItemName,
} from './section-menu.lib'

// Types
import type { SectionMenuGroup } from '../types/section-menu.types'

const menu: SectionMenuGroup[] = [
  {
    key: 'distribution',
    label: 'Atendimento',
    items: [
      { key: 'distribution/lead-distribution', label: 'Distribuição de leads' },
      {
        key: 'distribution/conversation-closing',
        label: 'Encerramento da conversa',
        keywords: 'finalizar inatividade',
      },
    ],
  },
  {
    key: 'privacy',
    label: 'Privacidade (LGPD)',
    items: [
      { key: 'privacy/lead-retention', label: 'Retenção de leads' },
      { key: 'privacy/erasures', label: 'Registro de exclusões' },
    ],
  },
]

const keys = (groups: SectionMenuGroup[]) =>
  groups.flatMap((group) => group.items.map((item) => item.key))

describe('filterSectionMenu', () => {
  it('busca vazia devolve o menu inteiro', () => {
    expect(filterSectionMenu(menu, '  ')).toBe(menu)
  })

  it('acha o item pelo nome, sem acento nem caixa, e some com os grupos vazios', () => {
    expect(keys(filterSectionMenu(menu, 'DISTRIBUICAO'))).toEqual([
      'distribution/lead-distribution',
    ])
  })

  it('quando bate no nome do grupo, traz o grupo inteiro', () => {
    expect(keys(filterSectionMenu(menu, 'privacidade'))).toEqual([
      'privacy/lead-retention',
      'privacy/erasures',
    ])
  })

  it('acha o item por uma palavra de `keywords`, sem acento nem caixa', () => {
    expect(keys(filterSectionMenu(menu, 'INATIVIDADE'))).toEqual([
      'distribution/conversation-closing',
    ])
  })

  it('sem resultado devolve lista vazia', () => {
    expect(filterSectionMenu(menu, 'xyz')).toEqual([])
  })
})

describe('findActiveSection', () => {
  it('acha o grupo e o item da chave', () => {
    const { group, item } = findActiveSection(menu, 'privacy/erasures')

    expect(group?.key).toBe('privacy')
    expect(item?.label).toBe('Registro de exclusões')
  })

  it('chave fora do menu não acha nada', () => {
    expect(findActiveSection(menu, 'nada')).toEqual({})
  })
})

describe('buildSectionMenu', () => {
  const groups = { account: ['general'], sending: ['campaigns', 'dispatches'] } as const
  const build = (available: readonly ('general' | 'campaigns' | 'dispatches')[]) =>
    buildSectionMenu(
      groups,
      available,
      (section) => ({ label: `item.${section}` }),
      (group) => `group.${group}`,
    )

  it('monta os grupos na ordem, com rótulo e chave de cada seção', () => {
    expect(build(['general', 'campaigns', 'dispatches'])).toEqual([
      {
        key: 'account',
        label: 'group.account',
        items: [{ key: 'general', label: 'item.general' }],
      },
      {
        key: 'sending',
        label: 'group.sending',
        items: [
          { key: 'campaigns', label: 'item.campaigns' },
          { key: 'dispatches', label: 'item.dispatches' },
        ],
      },
    ])
  })

  it('deixa de fora a seção que a pessoa não vê, e some com o grupo vazio', () => {
    expect(keys(build(['campaigns']))).toEqual(['campaigns'])
    expect(build(['campaigns']).map((group) => group.key)).toEqual(['sending'])
  })
})

describe('sectionMenuItemName', () => {
  it('sem contagem nem aviso, deixa o botão com o próprio texto', () => {
    expect(sectionMenuItemName({ key: 'a', label: 'Leads' })).toBeUndefined()
  })

  it('junta a contagem e o aviso entre parênteses, nessa ordem', () => {
    expect(sectionMenuItemName({ key: 'a', label: 'Convites', count: 0 })).toBe('Convites (0)')
    expect(
      sectionMenuItemName({
        key: 'a',
        label: 'Filas',
        status: { tone: 'critical', label: 'crítico' },
      }),
    ).toBe('Filas (crítico)')
    expect(
      sectionMenuItemName({
        key: 'a',
        label: 'Filas',
        count: 3,
        status: { tone: 'warning', label: 'atenção' },
      }),
    ).toBe('Filas (3) (atenção)')
  })
})
