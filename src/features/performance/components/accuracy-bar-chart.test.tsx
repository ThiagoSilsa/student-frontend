import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { cloneElement, isValidElement } from 'react'

import i18n from '#/i18n'

import { AccuracyBarChart } from './accuracy-bar-chart'

import type { ReactNode } from 'react'
import type * as Recharts from 'recharts'
import type { SubjectRow } from '../lib/performance.lib'

// O jsdom não mede o contêiner nem tem `matchMedia`: o gráfico recebe o tamanho direto.
vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof Recharts>()
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) =>
      isValidElement<{ width?: number; height?: number }>(children)
        ? cloneElement(children, { width: 600, height: 200 })
        : null,
  }
})

vi.mock('#/shared/hooks/use-mobile', () => ({ useIsMobile: () => false }))

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

const row = (id: string, name: string, correct: number, answered: number): SubjectRow =>
  ({ id, name, correct, answered }) as SubjectRow

const ROWS = [
  row('a', 'Língua Portuguesa', 10, 20),
  row('b', 'Raciocínio Lógico-Matemático', 18, 20),
  row('c', 'Noções de Informática', 0, 12),
  row('d', 'Direito Penal', 3, 3),
]

describe('AccuracyBarChart (regras de Desempenho, §4.16)', () => {
  it('ordena pela taxa, com "Poucas respostas" no fim, e quebra o nome em linhas inteiras', () => {
    const { container } = render(<AccuracyBarChart rows={ROWS} />)
    const names = [...container.querySelectorAll('.recharts-yAxis-tick-labels title')].map(
      (title) => title.textContent,
    )
    expect(names).toEqual([
      'Raciocínio Lógico-Matemático',
      'Língua Portuguesa',
      'Noções de Informática',
      'Direito Penal',
    ])
    const lines = [
      ...(container.querySelector('.recharts-yAxis-tick-labels text')?.querySelectorAll('tspan') ??
        []),
    ]
    expect(lines.map((line) => line.textContent)).toEqual(['Raciocínio', 'Lógico-Matemático'])
  })

  it('a legenda tem só "Acertos", e nenhuma parte é vermelha', () => {
    const { container } = render(<AccuracyBarChart rows={ROWS} />)

    expect(container.textContent).toContain('Acertos')
    expect(container.textContent).not.toContain('Erros')
    const fills = [...container.querySelectorAll('[fill]')].map((node) => node.getAttribute('fill'))
    expect(fills.some((fill) => fill?.includes('red'))).toBe(false)
  })
})
