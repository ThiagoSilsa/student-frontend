import { describe, expect, it } from 'vitest'

// Lib
import { resolveSectionTab } from './section-tab.lib'

describe('resolveSectionTab', () => {
  const sections = ['templates', 'campaigns', 'dispatch'] as const

  it('abre a seção que o endereço pede', () => {
    expect(resolveSectionTab(sections, 'campaigns')).toBe('campaigns')
  })

  it('cai na primeira quando o endereço não pede nada', () => {
    expect(resolveSectionTab(sections, undefined)).toBe('templates')
  })

  it('cai na primeira quando a seção pedida não existe', () => {
    // Endereço antigo, ou digitado à mão: derrubar a tela seria pior.
    expect(resolveSectionTab(sections, 'inexistente')).toBe('templates')
  })

  it('cai na primeira permitida quando a pedida não está disponível', () => {
    // Link compartilhado entre cargos diferentes é caminho normal, e não caso
    // de borda: respeitar a URL deixaria a tela vazia.
    expect(resolveSectionTab(['dispatch'], 'campaigns')).toBe('dispatch')
  })

  it('devolve indefinido sem nenhuma seção disponível', () => {
    // Cargo sem permissão para aba nenhuma. Quem chama decide o que mostrar —
    // inventar uma seção aqui renderizaria o que a API negaria.
    expect(resolveSectionTab([], 'campaigns')).toBeUndefined()
  })

  it('não confunde a seção pedida com prefixo de outra', () => {
    expect(resolveSectionTab(['campaigns'], 'camp')).toBe('campaigns')
  })
})
