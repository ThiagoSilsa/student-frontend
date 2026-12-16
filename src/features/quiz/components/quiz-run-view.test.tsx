import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import i18n from '#/i18n'

// Components
import { QuizRunView } from './quiz-run-view'

// Lib
import { EMPTY_DRAFT } from '../lib/quiz-run.lib'
import type { QuizRun } from '../lib/quiz-run.lib'

// Types
import type { ChoiceQuizDetail, ClassifyQuizDetail, QuizCorrection } from '../types/quiz.types'

/* A rodada com as alternativas compartilhadas (regras de Quiz, §5.6; D64). */

const STATE = { attempts: 0, mastered: false, pendingError: false }
const BASE = {
  id: 'q',
  name: 'Quiz',
  title: 'Título',
  about: 'Sobre',
  description: 'Descrição',
  disciplineName: 'Disciplina',
  guide: [],
  stats: { itemCount: 2, seen: 0, mastered: 0, pendingErrors: 0, answers: 0 },
  breakdown: [],
}

const CLASSIFY: ClassifyQuizDetail = {
  ...BASE,
  kind: 'classify',
  fixedOptionOrder: false,
  prompt: 'Qual lista?',
  lists: [
    { key: 'P', name: 'Princípio', plural: 'Princípios' },
    { key: 'D', name: 'Diretriz', plural: 'Diretrizes' },
    { key: 'O', name: 'Objetivo', plural: 'Objetivos' },
  ],
  items: [
    { id: 'a', text: 'Item A', state: STATE },
    { id: 'b', text: 'Item B', state: STATE },
  ],
}

const CHOICE: ChoiceQuizDetail = {
  ...BASE,
  kind: 'choice',
  fixedOptionOrder: false,
  items: [
    { id: 'a', group: 'G', context: 'Caso', prompt: null, options: ['um', 'dois'], state: STATE },
  ],
}

const RUN: QuizRun = {
  queue: ['a', 'b'],
  index: 0,
  records: [],
  optionOrders: {},
  draft: EMPTY_DRAFT,
}

function correction(given: string, right: string): QuizCorrection {
  return {
    itemId: 'a',
    correct: given === right,
    given,
    answer: right,
    article: null,
    hint: null,
    twins: [],
    excerpts: [],
    doctrine: null,
    wrongOptions: [],
    history: { attempts: 1, correctCount: 0 },
  }
}

const handlers = () => ({
  onSelect: vi.fn(),
  onCut: vi.fn(),
  onConfirm: vi.fn(),
  onNext: vi.fn(),
  onEnd: vi.fn(),
})

function option(letter: string) {
  return screen.getByRole('button', { name: new RegExp(`^Alternativa ${letter}`) })
}

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('QuizRunView (regras de Quiz, §5.6)', () => {
  it('classificar: as listas com a letra de cada uma; clicar marca e a tesoura corta', () => {
    const on = handlers()
    render(<QuizRunView detail={CLASSIFY} run={RUN} isSending={false} {...on} />)

    expect(option('P').textContent).toContain('Princípio')
    expect(option('O').textContent).toContain('Objetivo')
    fireEvent.click(option('D'))
    expect(on.onSelect).toHaveBeenCalledWith(1)
    fireEvent.click(screen.getByRole('button', { name: 'Cortar a alternativa O' }))
    expect(on.onCut).toHaveBeenCalledWith(2)
    expect(on.onConfirm).not.toHaveBeenCalled()
  })

  it('sem marcada, "Responder" fica desativado e pede para marcar uma', () => {
    render(<QuizRunView detail={CLASSIFY} run={RUN} isSending={false} {...handlers()} />)

    expect(screen.getByRole('button', { name: 'Responder' })).toHaveProperty('disabled', true)
    expect(screen.getByText('Marque uma alternativa para responder.')).toBeTruthy()
  })

  it('com a marcada e um corte, mostra os dois e confirma no "Responder"', () => {
    const on = handlers()
    const run = { ...RUN, draft: { selected: 'D', cut: ['O'] } }
    render(<QuizRunView detail={CLASSIFY} run={run} isSending={false} {...on} />)

    expect(option('D').getAttribute('aria-pressed')).toBe('true')
    expect(option('D').textContent).toContain('marcada')
    expect(option('O').textContent).toContain('cortada')
    expect(screen.getByRole('button', { name: 'Desfazer o corte da alternativa O' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Responder' }))
    expect(on.onConfirm).toHaveBeenCalledTimes(1)
  })

  it('com a resposta a caminho, trava as respostas e o "Encerrar"', () => {
    const run = { ...RUN, draft: { selected: 'D', cut: [] } }
    render(<QuizRunView detail={CLASSIFY} run={run} isSending {...handlers()} />)

    expect(option('P')).toHaveProperty('disabled', true)
    expect(screen.getByRole('button', { name: 'Responder' })).toHaveProperty('disabled', true)
    expect(screen.getByRole('button', { name: 'Encerrar' })).toHaveProperty('disabled', true)
  })

  it('corrigido: a certa e a errada, a correção e "Próximo", sem "Responder"', () => {
    const on = handlers()
    const run: QuizRun = {
      ...RUN,
      records: [{ itemId: 'a', correction: correction('D', 'P') }],
      draft: { selected: null, cut: ['O'] },
    }
    render(<QuizRunView detail={CLASSIFY} run={run} isSending={false} {...on} />)

    expect(option('P').dataset.appearance).toBe('correct')
    expect(option('D').dataset.appearance).toBe('wrong')
    expect(option('O').dataset.appearance).toBe('cut')
    expect(option('P')).toHaveProperty('disabled', true)
    expect(screen.queryByRole('button', { name: 'Responder' })).toBeNull()
    expect(screen.getByText('Errado: você marcou Diretriz.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Próximo' }))
    expect(on.onNext).toHaveBeenCalledTimes(1)
  })

  it('a correção toca o efeito, e o quiz buscado de novo não o interrompe', () => {
    const on = handlers()
    const ready = { ...RUN, draft: { selected: 'D', cut: [] } }
    const answered: QuizRun = {
      ...ready,
      records: [{ itemId: 'a', correction: correction('D', 'P') }],
      draft: EMPTY_DRAFT,
    }
    const { rerender } = render(
      <QuizRunView detail={CLASSIFY} run={ready} isSending={false} {...on} />,
    )
    rerender(<QuizRunView detail={CLASSIFY} run={answered} isSending={false} {...on} />)
    expect(option('P').className).toContain('alternative-glow')
    expect(option('D').className).toContain('alternative-shake')

    rerender(<QuizRunView detail={{ ...CLASSIFY }} run={answered} isSending={false} {...on} />)
    expect(option('P').className).toContain('alternative-glow')
    expect(option('D').className).toContain('alternative-shake')
  })

  it('escolher: as opções na ordem da rodada, de A em diante', () => {
    const run = { ...RUN, queue: ['a'], optionOrders: { a: ['dois', 'um'] } }
    render(<QuizRunView detail={CHOICE} run={run} isSending={false} {...handlers()} />)

    expect(option('A').textContent).toContain('dois')
    expect(option('B').textContent).toContain('um')
    expect(screen.queryByRole('button', { name: /^Alternativa C/ })).toBeNull()
  })
})
