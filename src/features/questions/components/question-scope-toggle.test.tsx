import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import i18n from '#/i18n'

import { QuestionScopeToggle } from './question-scope-toggle'

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('QuestionScopeToggle (regras de Questões, §2.4)', () => {
  it('mostra as duas opções num grupo, com "Meu curso" ligado', () => {
    render(<QuestionScopeToggle scope="course" courseName="GM de São Gonçalo" onChange={vi.fn()} />)

    expect(screen.getByRole('radiogroup', { name: 'Quais questões mostrar' })).not.toBeNull()
    expect(screen.getByRole('radio', { name: 'Meu curso' }).getAttribute('aria-checked')).toBe(
      'true',
    )
    expect(
      screen.getByRole('radio', { name: 'Todas as questões' }).getAttribute('aria-checked'),
    ).toBe('false')
    expect(screen.queryByText(/fora do edital/)).toBeNull()
  })

  it('troca pelo clique, e as setas andam entre as opções', async () => {
    const onChange = vi.fn()
    render(
      <QuestionScopeToggle scope="course" courseName="GM de São Gonçalo" onChange={onChange} />,
    )

    fireEvent.click(screen.getByRole('radio', { name: 'Todas as questões' }))
    expect(onChange).toHaveBeenLastCalledWith('all')

    // As setas levam o foco à outra opção (o grupo de botões do Radix).
    const mine = screen.getByRole('radio', { name: 'Meu curso' })
    mine.focus()
    fireEvent.keyDown(mine, { key: 'ArrowRight' })
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Todas as questões' })),
    )
  })

  it('em "Todas", diz que entram as questões fora do edital do curso', () => {
    render(<QuestionScopeToggle scope="all" courseName="GM de São Gonçalo" onChange={vi.fn()} />)
    expect(screen.getByText(/fora do edital de GM de São Gonçalo/)).not.toBeNull()
  })

  it('sem o nome do curso, diz "do seu curso"', () => {
    render(<QuestionScopeToggle scope="all" courseName={undefined} onChange={vi.fn()} />)
    expect(screen.getByText(/fora do edital do seu curso/)).not.toBeNull()
  })
})
