import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { CoursePagination } from './course-pagination'

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('CoursePagination (regras de cursos e recorte, §5.9)', () => {
  it('some quando a busca cabe numa página', () => {
    const { container } = render(
      <CoursePagination page={1} totalPages={1} onPageChange={vi.fn()} />,
    )

    expect(container.innerHTML).toBe('')
  })

  it('marca a página atual e trava o anterior na primeira página', () => {
    render(<CoursePagination page={1} totalPages={3} onPageChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Página 1' }).getAttribute('aria-current')).toBe(
      'page',
    )
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Página anterior' }).disabled,
    ).toBe(true)
  })

  it('vai para a página escolhida, para a próxima e para a anterior', () => {
    const onPageChange = vi.fn()
    render(<CoursePagination page={2} totalPages={3} onPageChange={onPageChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Página 3' }))
    fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }))
    fireEvent.click(screen.getByRole('button', { name: 'Página anterior' }))

    expect(onPageChange.mock.calls).toEqual([[3], [3], [1]])
  })

  it('trava a próxima na última página', () => {
    render(<CoursePagination page={3} totalPages={3} onPageChange={vi.fn()} />)

    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próxima página' }).disabled).toBe(
      true,
    )
  })
})
