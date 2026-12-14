import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'

// Components
import { SectionMenuStatusDot } from './section-menu-status-dot'

// Types
import type { SectionMenuItemStatus } from '../types/section-menu.types'

describe('SectionMenuStatusDot', () => {
  const dotOf = (tone: SectionMenuItemStatus['tone']) =>
    render(<SectionMenuStatusDot status={{ tone, label: tone }} />).container.firstElementChild

  it('pinta o crítico de vermelho e a atenção de âmbar, com o tom no data-tone', () => {
    const critical = dotOf('critical')
    const warning = dotOf('warning')

    expect(critical?.getAttribute('data-tone')).toBe('critical')
    expect(critical?.className).toContain('bg-destructive')
    expect(warning?.getAttribute('data-tone')).toBe('warning')
    expect(warning?.className).toContain('bg-warning')
  })

  it('fica fora da leitura de tela, porque o aviso vai no nome do item', () => {
    const dot = dotOf('critical')

    expect(dot?.getAttribute('aria-hidden')).toBe('true')
    expect(dot?.textContent).toBe('')
  })

  it('desenha o feito como o visto verde e o pulado como o traço cinza, fora da leitura de tela', () => {
    const done = dotOf('done')
    const skipped = dotOf('skipped')

    expect(done?.tagName.toLowerCase()).toBe('svg')
    expect(done?.getAttribute('data-tone')).toBe('done')
    expect(done?.getAttribute('class')).toContain('text-emerald-600')
    expect(done?.getAttribute('aria-hidden')).toBe('true')
    expect(skipped?.tagName.toLowerCase()).toBe('svg')
    expect(skipped?.getAttribute('class')).toContain('text-muted-foreground')
  })
})
