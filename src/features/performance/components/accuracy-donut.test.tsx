import { beforeAll, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { cloneElement, isValidElement } from 'react'

import i18n from '#/i18n'

import { AccuracyDonut } from './accuracy-donut'

import type { ReactNode } from 'react'
import type * as Recharts from 'recharts'

// O jsdom não mede o contêiner: a rosca recebe o tamanho direto.
vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof Recharts>()
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) =>
      isValidElement<{ width?: number; height?: number }>(children)
        ? cloneElement(children, { width: 184, height: 184 })
        : null,
  }
})

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

const TOTALS = { answered: 386, correct: 261 }

function center() {
  return screen.getByTestId('donut-center')
}

/** As fatias desenhadas, na ordem: acertos e erros. */
function sectors(container: HTMLElement) {
  return [...container.querySelectorAll('.recharts-pie-sector')]
}

describe('AccuracyDonut (regras de Desempenho, §4.14)', () => {
  it('sem destaque, o centro mostra a taxa, e não há tooltip', () => {
    const { container } = render(<AccuracyDonut totals={TOTALS} />)

    expect(center().textContent).toBe('68%de acerto')
    expect(center().getAttribute('aria-live')).toBe('polite')
    expect(container.querySelector('.recharts-tooltip-wrapper')).toBeNull()
  })

  it('o mouse numa fatia mostra aquela parte no centro e esmaece a outra', () => {
    const { container } = render(<AccuracyDonut totals={TOTALS} />)
    expect(sectors(container)).toHaveLength(2)

    fireEvent.pointerMove(container.firstElementChild!, { pointerType: 'mouse' })
    fireEvent.mouseEnter(sectors(container)[1])
    expect(center().textContent).toBe('125 erros32% das respostas')
    expect(container.querySelector('[data-part="correct"]')?.getAttribute('fill-opacity')).toBe(
      '0.55',
    )
    expect(container.querySelector('[data-part="wrong"]')?.getAttribute('fill-opacity')).toBe('1')

    // O recharts redesenha as fatias: cada evento procura a fatia de novo.
    fireEvent.mouseLeave(sectors(container)[1])
    expect(center().textContent).toBe('68%de acerto')
  })

  it('o foco num item da legenda mostra a parte; sair do foco volta à taxa', () => {
    render(<AccuracyDonut totals={TOTALS} />)
    const correct = screen.getByRole('button', { name: /Acertos: 261/ })

    act(() => correct.focus())
    expect(center().textContent).toBe('261 acertos68% das respostas')
    expect(correct.getAttribute('aria-pressed')).toBe('true')

    act(() => correct.blur())
    expect(center().textContent).toBe('68%de acerto')
  })

  it('o toque numa fatia escolhe a parte; tocar de novo, ou fora, volta à taxa', () => {
    const { container } = render(<AccuracyDonut totals={TOTALS} />)
    const root = container.firstElementChild!
    const correct = () => sectors(container)[0]

    fireEvent.pointerDown(root, { pointerType: 'touch' })
    fireEvent.click(correct())
    expect(center().textContent).toBe('261 acertos68% das respostas')
    fireEvent.click(correct())
    expect(center().textContent).toBe('68%de acerto')

    fireEvent.click(correct())
    fireEvent.pointerDown(document.body)
    expect(center().textContent).toBe('68%de acerto')
  })

  it('o toque num item da legenda alterna a parte', () => {
    render(<AccuracyDonut totals={TOTALS} />)
    const wrong = screen.getByRole('button', { name: /Erros: 125/ })

    fireEvent.pointerDown(wrong, { pointerType: 'touch' })
    act(() => wrong.focus())
    fireEvent.click(wrong, { detail: 1 })
    expect(center().textContent).toBe('125 erros32% das respostas')

    fireEvent.pointerDown(wrong, { pointerType: 'touch' })
    fireEvent.click(wrong, { detail: 1 })
    expect(center().textContent).toBe('68%de acerto')
  })

  it('a parte pequena não aparece com 0% nem a grande com 100% (1 erro em 1000)', () => {
    render(<AccuracyDonut totals={{ answered: 1000, correct: 999 }} />)

    act(() => screen.getByRole('button', { name: /Erros: 1/ }).focus())
    expect(center().textContent).toBe('1 erromenos de 1% das respostas')
    act(() => screen.getByRole('button', { name: /Acertos: 999/ }).focus())
    expect(center().textContent).toBe('999 acertosmais de 99% das respostas')
  })
})

describe('o cursor da rosca (regras de Desempenho, §4.17)', () => {
  it('as partes não mostram o cursor de mão; os itens da legenda são botões', () => {
    const { container } = render(<AccuracyDonut totals={TOTALS} />)

    expect(
      container.querySelector('.recharts-pie.cursor-pointer, .recharts-pie .cursor-pointer'),
    ).toBeNull()
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })
})
