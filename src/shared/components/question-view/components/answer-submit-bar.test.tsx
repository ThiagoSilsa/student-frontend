import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { AnswerSubmitBar } from './answer-submit-bar'

/* O "Responder" (regras de Questões, §4.5; regras de Quiz, §5.6). */

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('AnswerSubmitBar', () => {
  it('sem nada marcado, fica desativado e diz para marcar uma', () => {
    render(<AnswerSubmitBar canSubmit={false} isSending={false} needsChoice onSubmit={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Responder' })).toHaveProperty('disabled', true)
    expect(screen.getByText('Marque uma alternativa para responder.')).toBeTruthy()
  })

  it('com uma marcada, responde ao clicar e esconde o aviso', () => {
    const onSubmit = vi.fn()
    render(<AnswerSubmitBar canSubmit isSending={false} needsChoice={false} onSubmit={onSubmit} />)

    fireEvent.click(screen.getByRole('button', { name: 'Responder' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Marque uma alternativa para responder.')).toBeNull()
  })

  it('enquanto a resposta vai, fica desativado', () => {
    render(<AnswerSubmitBar canSubmit isSending needsChoice={false} onSubmit={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Responder' })).toHaveProperty('disabled', true)
    expect(screen.getByText('Enviando a resposta…')).toBeTruthy()
  })
})
