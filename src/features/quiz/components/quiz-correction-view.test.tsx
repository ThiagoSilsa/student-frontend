import { beforeAll, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

// Components
import { QuizCorrectionView } from './quiz-correction-view'

// Constants
import {
  CORRECT_BORDER_CLASS,
  CORRECT_ICON_CLASS,
  CORRECT_TEXT_CLASS,
  CORRECT_TINT_CLASS,
  WRONG_BORDER_CLASS,
  WRONG_ICON_CLASS,
  WRONG_TEXT_CLASS,
  WRONG_TINT_CLASS,
} from '#/shared/constants/answer-colors.constant'

// Types
import type { ChoiceQuizDetail, QuizCorrection } from '../types/quiz.types'

/* As cores da correção do quiz (regras de Quiz, §5.8; D52): os tons validados, com ícone e texto. */

const STATE = { attempts: 0, mastered: false, pendingError: false }
const DETAIL: ChoiceQuizDetail = {
  id: 'q',
  name: 'Quiz',
  title: 'Título',
  about: 'Sobre',
  description: 'Descrição',
  disciplineName: 'Disciplina',
  guide: [],
  stats: { itemCount: 1, seen: 0, mastered: 0, pendingErrors: 0, answers: 0 },
  breakdown: [],
  kind: 'choice',
  fixedOptionOrder: false,
  items: [
    { id: 'a', group: 'G', context: 'Caso', prompt: null, options: ['A', 'B'], state: STATE },
  ],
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
    wrongOptions: [{ option: 'B', reason: 'Porque não.' }],
    history: { attempts: 1, correctCount: 0 },
  }
}

/** As classes de cada token, separadas, para conferir que todas estão no elemento. */
function classesOf(...tokens: string[]): string[] {
  return tokens.flatMap((token) => token.split(' '))
}

function expectClasses(element: Element, ...tokens: string[]) {
  for (const name of classesOf(...tokens)) expect(element.classList.contains(name)).toBe(true)
}

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('QuizCorrectionView (regras de Quiz, §5.8)', () => {
  it('certo: borda, fundo e texto verdes validados, com o visto', () => {
    render(<QuizCorrectionView detail={DETAIL} correction={correction('A', 'A')} />)
    const box = screen.getByRole('status')

    expectClasses(box, CORRECT_BORDER_CLASS, CORRECT_TINT_CLASS)
    expect(box.className).not.toMatch(/-500/)
    expectClasses(screen.getByText('Certo!'), CORRECT_TEXT_CLASS)
    const icon = box.querySelector('svg')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expectClasses(icon as Element, CORRECT_ICON_CLASS)
    expect(icon?.classList.contains('lucide-circle-check')).toBe(true)
  })

  it('errado: borda, fundo e texto vermelhos validados, com o X e a marcada em destaque', () => {
    render(<QuizCorrectionView detail={DETAIL} correction={correction('B', 'A')} />)
    const box = screen.getByRole('status')

    expectClasses(box, WRONG_BORDER_CLASS, WRONG_TINT_CLASS)
    expect(box.className).not.toMatch(/-500/)
    expectClasses(screen.getByText(/^Errado/), WRONG_TEXT_CLASS)
    const icon = box.querySelector('svg')
    expectClasses(icon as Element, WRONG_ICON_CLASS)
    expect(icon?.classList.contains('lucide-circle-x')).toBe(true)

    const marked = screen.getByText('Porque não.').closest('li')
    expectClasses(marked as Element, WRONG_TINT_CLASS)
    // O "(sua resposta)" fica na cor do texto: cinza sobre o vermelho dobrado não passa de 4,5:1.
    expect(marked?.querySelector('.text-muted-foreground')).toBeNull()
  })
})
