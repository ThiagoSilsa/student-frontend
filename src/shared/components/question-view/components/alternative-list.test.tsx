import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { AlternativeList } from './alternative-list'

import type { AlternativeAppearance } from '../types/question-view.types'

/* Os estados visuais das alternativas (regras de Questões, §4.16; D63). */

const ALTERNATIVES = ['Primeira', 'Segunda', 'Terceira']

/** A folha dos efeitos; o vitest não carrega CSS, então o teste a lê como texto. */
const interactionCss = readFileSync(resolve(process.cwd(), 'src/styles/interaction.css'), 'utf8')

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

function renderList(appearances: AlternativeAppearance[], cut: number[] = [], locked = false) {
  return render(
    <AlternativeList
      alternatives={ALTERNATIVES}
      appearanceOf={(index) => appearances[index]}
      cut={cut}
      locked={locked}
      onSelect={vi.fn()}
      onCut={vi.fn()}
    />,
  )
}

function choice(letter: string) {
  return screen.getByRole('button', { name: new RegExp(`^Alternativa ${letter}`) })
}

describe('AlternativeList (regras de Questões, §4.16)', () => {
  it('em repouso, realça no mouse e no foco, com transição que some com menos movimento', () => {
    renderList(['idle', 'idle', 'idle'])
    const a = choice('A')

    expect(a.dataset.appearance).toBe('idle')
    expect(a.className).toContain('enabled:hover:border-primary/50')
    expect(a.className).toContain('duration-200')
    expect(a.className).toContain('motion-reduce:transition-none')
    expect(a.className).toContain('motion-safe:enabled:active:scale-[0.98]')
    expect(a.querySelector('[data-testid="alternative-state-icon"]')).toBeNull()
  })

  it('marcada: cor primária, letra cheia, ícone de marcado e aria-pressed', () => {
    const { rerender } = renderList(['idle', 'idle', 'idle'])
    rerender(
      <AlternativeList
        alternatives={ALTERNATIVES}
        appearanceOf={(index) => (index === 1 ? 'selected' : 'idle')}
        cut={[]}
        locked={false}
        onSelect={vi.fn()}
        onCut={vi.fn()}
      />,
    )
    const b = choice('B')

    expect(b.getAttribute('aria-pressed')).toBe('true')
    expect(b.className).toContain('bg-primary/10')
    expect(b.querySelector('.bg-primary')).not.toBeNull()
    // O ícone entra com a escala só na troca de estado.
    expect(
      b.querySelector('[data-testid="alternative-state-icon"]')?.getAttribute('class'),
    ).toContain('alternative-pop')
  })

  it('cortada: o risco, esmaecida e sem cor, letra tracejada e a tesoura ativa', () => {
    renderList(['idle', 'cut', 'idle'], [1])
    const b = choice('B')

    expect(b.className).toContain('opacity-45')
    expect(b.className).toContain('grayscale')
    expect(b.querySelector('.alternative-strike')?.getAttribute('data-cut')).toBe('true')
    expect(b.querySelector('.border-dashed')).not.toBeNull()
    const scissors = screen.getByRole('button', { name: 'Desfazer o corte da alternativa B' })
    expect(scissors.getAttribute('aria-pressed')).toBe('true')
    expect(scissors.className).toContain('[&_svg]:-rotate-12')
    expect(choice('A').querySelector('.alternative-strike')?.getAttribute('data-cut')).toBe('false')
  })

  it('corrigida na hora: a certa brilha, a errada treme, e as outras esmaecem', () => {
    const { rerender } = renderList(['idle', 'selected', 'idle'])
    rerender(
      <AlternativeList
        alternatives={ALTERNATIVES}
        appearanceOf={(index) => (['correct', 'wrong', 'idle'] as const)[index]}
        cut={[]}
        locked
        onSelect={vi.fn()}
        onCut={vi.fn()}
      />,
    )

    expect(choice('A').className).toContain('alternative-glow')
    expect(choice('A').className).toContain('border-emerald-600')
    expect(choice('B').className).toContain('alternative-shake')
    expect(choice('B').className).toContain('border-red-800')
    expect(choice('C').className).toContain('opacity-70')
    expect(choice('A').textContent).toContain(', certa')
    expect(choice('B').textContent).toContain(', marcada, errada')
  })

  it('cada troca toca o efeito de novo, comparando com a vista anterior', () => {
    const view = (selected: number) => (
      <AlternativeList
        alternatives={ALTERNATIVES}
        appearanceOf={(index) => (index === selected ? 'selected' : 'idle')}
        cut={[]}
        locked={false}
        onSelect={vi.fn()}
        onCut={vi.fn()}
      />
    )
    const icon = (letter: string) =>
      choice(letter).querySelector('[data-testid="alternative-state-icon"]')?.getAttribute('class')
    // Retomada com A marcada: sem efeito ao abrir.
    const { rerender } = render(view(0))
    expect(icon('A')).not.toContain('alternative-pop')

    rerender(view(1))
    expect(icon('B')).toContain('alternative-pop')
    rerender(view(0))
    expect(icon('A')).toContain('alternative-pop')
  })

  it('aberta já corrigida (a revisão), não toca os efeitos de entrada', () => {
    renderList(['correct', 'wrong', 'idle'], [], true)

    expect(choice('A').className).not.toContain('alternative-glow')
    expect(choice('B').className).not.toContain('alternative-shake')
    expect(choice('A').querySelector('[data-testid="alternative-state-icon"]')).not.toBeNull()
  })

  it('com as teclas próprias (o quiz de classificar), a bolinha e os rótulos usam elas', () => {
    render(
      <AlternativeList
        alternatives={['Princípio', 'Diretriz', 'Objetivo']}
        appearanceOf={() => 'idle'}
        letters={['P', 'D', 'O']}
        cut={[]}
        locked={false}
        onSelect={vi.fn()}
        onCut={vi.fn()}
      />,
    )

    expect(choice('D').textContent).toContain('Diretriz')
    expect(screen.getByRole('button', { name: 'Cortar a alternativa O' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^Alternativa A/ })).toBeNull()
  })

  it('além da quinta, sem tecla própria, a alternativa leva o número', () => {
    render(
      <AlternativeList
        alternatives={['1', '2', '3', '4', '5', '6']}
        appearanceOf={() => 'idle'}
        cut={[]}
        locked={false}
        onSelect={vi.fn()}
        onCut={vi.fn()}
      />,
    )

    expect(choice('E')).toBeTruthy()
    expect(choice('6')).toBeTruthy()
  })

  it('com menos movimento, o CSS desliga o risco animado, a escala, o brilho e o tremor', () => {
    const reduced = interactionCss.slice(interactionCss.indexOf('prefers-reduced-motion'))
    for (const name of [
      'alternative-strike',
      'alternative-pop',
      'alternative-glow',
      'alternative-shake',
    ]) {
      expect(reduced).toContain(`.${name}`)
    }
    expect(reduced).toMatch(/transition: none/)
    expect(reduced).toMatch(/animation: none/)
  })
})
