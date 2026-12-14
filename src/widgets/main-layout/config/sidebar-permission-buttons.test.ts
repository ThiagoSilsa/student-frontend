import { describe, expect, it } from 'vitest'

import { sidebarItems } from './sidebar-permission-buttons'
import { filterSidebarItems } from '../lib/filter-sidebar-items'

import type { AuthUser } from '#/shared/types/auth.types'

const student: AuthUser = {
  id: 'u1',
  email: 'aluno@exemplo.com',
  name: 'Aluno',
  role: 'STUDENT',
  permissionCodes: [],
}

describe('menu da área do aluno', () => {
  it('mostra todos os itens para o aluno, sem pedir permissão', () => {
    expect(filterSidebarItems(sidebarItems, student)).toHaveLength(sidebarItems.length)
  })

  it('tem um caminho próprio em cada item', () => {
    const paths = sidebarItems.map((item) => item.path)
    expect(paths.every(Boolean)).toBe(true)
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('começa pelo Início', () => {
    expect(sidebarItems[0]?.path).toBe('/home')
  })
})
