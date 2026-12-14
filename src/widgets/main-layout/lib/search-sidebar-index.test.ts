import { describe, expect, it } from 'vitest'

// Types
import type { SidebarItem } from '../types/sidebar.type'

// Lib
import { buildSearchIndex } from './search-sidebar-index'

const Icon = () => null

describe('buildSearchIndex', () => {
  it('leva a chave da descrição e das palavras-chave do searchOverrides, sem traduzir', () => {
    const [page] = buildSearchIndex([{ label: 'sidebar.items.home', icon: Icon, path: '/' }])

    expect(page).toEqual({
      label: 'sidebar.items.home',
      path: '/',
      icon: Icon,
      description: 'sidebar.items.home-desc',
      breadcrumb: [],
      keywords: 'sidebar.items.home-keywords',
    })
  })

  it('deixa a descrição e as palavras-chave vazias no item sem enriquecimento', () => {
    const [page] = buildSearchIndex([{ label: 'sidebar.items.kpis', icon: Icon, path: '/kpis' }])

    expect(page.description).toBeUndefined()
    expect(page.keywords).toBeUndefined()
  })

  it('achata os filhos e os grupos, e a trilha leva o pai com caminho e o grupo', () => {
    const items: SidebarItem[] = [
      {
        label: 'sidebar.items.settings',
        icon: Icon,
        children: [{ label: 'sidebar.items.general', icon: Icon, path: '/settings/general' }],
      },
      {
        label: 'sidebar.items.automation',
        icon: Icon,
        path: '/automation',
        children: [{ label: 'sidebar.items.chat-whatsapp', icon: Icon, path: '/whatsapp' }],
      },
      {
        label: 'sidebar.items.settings',
        icon: Icon,
        groups: [
          {
            label: 'sidebar.groups.management',
            items: [{ label: 'sidebar.items.roles', icon: Icon, path: '/roles' }],
          },
        ],
      },
    ]

    const index = buildSearchIndex(items)

    expect(index.map(({ path, breadcrumb }) => ({ path, breadcrumb }))).toEqual([
      // O container sem caminho não entra na trilha dos filhos.
      { path: '/settings/general', breadcrumb: [] },
      { path: '/automation', breadcrumb: [] },
      { path: '/whatsapp', breadcrumb: ['sidebar.items.automation'] },
      { path: '/roles', breadcrumb: ['sidebar.items.settings', 'sidebar.groups.management'] },
    ])
  })
})
