import { beforeAll, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { rhythmDays } from '../lib/weekly-rhythm.lib'
import { RhythmWeekChart } from './rhythm-week-chart'

/* A caixinha do dia acima da barra (regras do Início, §3.5 e §3.7; D58). */

/** Terça, 15/12/2026: segunda sem resposta, hoje com 12, quarta em diante sem chegar. */
const DAYS = rhythmDays(
  [
    { date: '2026-12-14', answered: 0, correct: 0 },
    { date: '2026-12-15', answered: 12, correct: 9 },
    { date: '2026-12-16', answered: 0, correct: 0 },
    { date: '2026-12-17', answered: 0, correct: 0 },
    { date: '2026-12-18', answered: 0, correct: 0 },
    { date: '2026-12-19', answered: 0, correct: 0 },
    { date: '2026-12-20', answered: 0, correct: 0 },
  ],
  '2026-12-15',
)

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

function column(name: RegExp) {
  return screen.getByRole('img', { name })
}

function tooltip() {
  return screen.queryByTestId('rhythm-day-tooltip')
}

describe('RhythmWeekChart (regras do Início, §3.7)', () => {
  it('sem mouse, foco ou toque, não mostra caixinha nem linha de leitura', () => {
    render(<RhythmWeekChart days={DAYS} />)

    expect(tooltip()).toBeNull()
    expect(screen.queryByText(/^terça-feira, 15 de dezembro: /, { selector: 'p' })).toBeNull()
  })

  it('o mouse mostra a caixinha do dia acima do total, que continua à vista', () => {
    render(<RhythmWeekChart days={DAYS} />)
    const today = column(/^terça-feira/)

    fireEvent.pointerEnter(today, { pointerType: 'mouse' })
    const box = tooltip()
    expect(box?.textContent).toBe('terça-feira, 15 de dez.12 questões9 acertos3 erros')
    expect(box?.getAttribute('aria-hidden')).toBe('true')
    // A caixinha fica dentro do total, presa acima dele: o número segue escrito.
    expect(box?.parentElement?.textContent?.startsWith('12')).toBe(true)
    expect(box?.className).toContain('bottom-full')

    fireEvent.pointerLeave(today, { pointerType: 'mouse' })
    expect(tooltip()).toBeNull()
  })

  it('o foco do teclado mostra a caixinha, e o mouse que sai de outra coluna não a apaga', () => {
    render(<RhythmWeekChart days={DAYS} />)
    const monday = column(/^segunda-feira/)
    const sunday = column(/^domingo/)

    fireEvent.focus(monday)
    expect(tooltip()?.textContent).toBe('segunda-feira, 14 de dez.Nenhuma questão')

    fireEvent.pointerEnter(sunday, { pointerType: 'mouse' })
    expect(tooltip()?.textContent).toBe('domingo, 20 de dez.Ainda não chegou')
    fireEvent.pointerLeave(sunday, { pointerType: 'mouse' })
    expect(tooltip()?.textContent).toBe('segunda-feira, 14 de dez.Nenhuma questão')

    fireEvent.keyDown(monday, { key: 'Escape' })
    expect(tooltip()).toBeNull()

    fireEvent.focus(monday)
    fireEvent.blur(monday)
    expect(tooltip()).toBeNull()
  })

  it('o toque mostra a caixinha e não a apaga ao soltar; tocar fora a apaga', () => {
    render(<RhythmWeekChart days={DAYS} />)
    const today = column(/^terça-feira/)

    fireEvent.pointerEnter(today, { pointerType: 'touch' })
    expect(tooltip()).toBeNull()
    fireEvent.click(today)
    fireEvent.pointerLeave(today, { pointerType: 'touch' })
    expect(tooltip()?.textContent).toContain('12 questões')

    fireEvent.blur(today)
    expect(tooltip()).toBeNull()
  })

  it('alinha a caixinha pelo lado de dentro nas pontas da semana', () => {
    render(<RhythmWeekChart days={DAYS} />)

    fireEvent.click(column(/^segunda-feira/))
    expect(tooltip()?.className).toContain('left-0')
    fireEvent.click(column(/^quinta-feira/))
    expect(tooltip()?.className).toContain('-translate-x-1/2')
    fireEvent.click(column(/^domingo/))
    expect(tooltip()?.className).toContain('right-0')
  })

  it('dia sem resposta não desenha barra nem traço: só o "0" no dia que passou', () => {
    const { container } = render(<RhythmWeekChart days={DAYS} />)
    const items = container.querySelectorAll('li')

    // Só hoje tem barra: as duas partes (acertos e erros), com a cor de fundo.
    expect(items[0].querySelectorAll('[class*="bg-emerald"], [class*="bg-red"]')).toHaveLength(0)
    expect(items[0].querySelectorAll('[class*="bg-border"]')).toHaveLength(0)
    expect(items[1].querySelectorAll('[class*="bg-emerald"], [class*="bg-red"]')).toHaveLength(2)
    expect(items[3].querySelectorAll('[class*="bg-border"]')).toHaveLength(0)
    expect(items[0].textContent).toMatch(/^0seg/)
    expect(items[3].textContent).toMatch(/^qui/)
  })
})
