import { describe, expect, it } from 'vitest'

// Lib
import { containsPath } from './contains-path'

// Types
import type { SidebarItem } from '../types/sidebar.type'

/** Item de menu mínimo — o ícone não participa da decisão. */
const item = (over: Partial<SidebarItem>): SidebarItem => ({
  label: 'x',
  icon: () => null,
  ...over,
})

describe('containsPath', () => {
  it('reconhece o próprio caminho', () => {
    expect(containsPath(item({ path: '/costs' }), '/costs')).toBe(true)
  })

  it('reconhece uma página abaixo do caminho', () => {
    expect(containsPath(item({ path: '/settings' }), '/settings/general')).toBe(true)
  })

  it('não confunde caminho com prefixo de outro', () => {
    // Sem o corte por `/`, a lista de unidades acenderia em qualquer rota que
    // começasse com o mesmo texto.
    expect(containsPath(item({ path: '/management/units' }), '/management/unitsX')).toBe(false)
  })

  it('encontra a página dentro de um grupo', () => {
    const menu = item({
      groups: [{ label: 'g', items: [item({ path: '/automation/email' })] }],
    })

    expect(containsPath(menu, '/automation/email')).toBe(true)
  })

  it('encontra a página em children aninhados', () => {
    const menu = item({ children: [item({ children: [item({ path: '/tasks' })] })] })

    expect(containsPath(menu, '/tasks')).toBe(true)
  })

  it('aceita caminho declarado à parte, que não desce do principal', () => {
    // O detalhe de uma unidade é da mesma seção que a lista, e o endereço não
    // diz isso: recarregar nele fecharia o menu.
    const units = item({ path: '/management/units', matchPaths: ['/management/unit'] })

    expect(containsPath(units, '/management/unit/abc')).toBe(true)
  })

  it('nega a página de outra seção', () => {
    const menu = item({
      groups: [{ label: 'g', items: [item({ path: '/settings/general' })] }],
    })

    expect(containsPath(menu, '/ranking')).toBe(false)
  })

  it('nega o menu sem caminho nem filhos', () => {
    expect(containsPath(item({}), '/home')).toBe(false)
  })
})
