import { describe, expect, it } from 'vitest'

// Lib
import {
  advanceRun,
  answerLabel,
  currentOptions,
  buildConfusion,
  buildGroupScores,
  canConfirm,
  countCorrect,
  cutOption,
  EMPTY_DRAFT,
  currentItemId,
  currentRecord,
  isLastItem,
  itemOptions,
  itemsForMode,
  optionAppearance,
  percentOf,
  recordAnswer,
  runProgress,
  selectOption,
  shuffle,
  startQuizRun,
  wrongRecords,
} from './quiz-run.lib'
import type { QuizRun, RunRecord } from './quiz-run.lib'

// Types
import type { ChoiceQuizDetail, ClassifyQuizDetail, QuizCorrection } from '../types/quiz.types'

const STATE = { attempts: 0, mastered: false, pendingError: false }
const STATS = { itemCount: 3, seen: 0, mastered: 0, pendingErrors: 0, answers: 0 }

const BASE = {
  id: 'q',
  name: 'Quiz',
  title: 'Título',
  about: 'Sobre',
  description: 'Descrição',
  disciplineName: 'Disciplina',
  guide: [],
  stats: STATS,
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
  ],
  items: [
    { id: 'a', text: 'A', state: STATE },
    { id: 'b', text: 'B', state: { attempts: 1, mastered: false, pendingError: true } },
    { id: 'c', text: 'C', state: STATE },
  ],
}

function choice(fixedOptionOrder: boolean): ChoiceQuizDetail {
  return {
    ...BASE,
    kind: 'choice',
    fixedOptionOrder,
    items: [
      { id: 'a', group: 'G1', context: 'c', prompt: null, options: ['1', '2', '3'], state: STATE },
      { id: 'b', group: 'G2', context: 'c', prompt: null, options: ['1', '2', '3'], state: STATE },
    ],
  }
}

/** Um sorteio previsível: sempre o primeiro. */
const FIRST = () => 0

function correction(itemId: string, given: string, answer: string): QuizCorrection {
  return {
    itemId,
    correct: given === answer,
    given,
    answer,
    article: null,
    hint: null,
    twins: [],
    excerpts: [],
    doctrine: null,
    wrongOptions: [],
    history: { attempts: 1, correctCount: given === answer ? 1 : 0 },
  }
}

function record(itemId: string, given: string, answer: string): RunRecord {
  return { itemId, correction: correction(itemId, given, answer) }
}

describe('shuffle', () => {
  it('mantém os itens e não muda a lista recebida', () => {
    const list = [1, 2, 3, 4]
    const result = shuffle(list, FIRST)
    expect([...result].sort()).toEqual(list)
    expect(list).toEqual([1, 2, 3, 4])
    expect(result).toEqual([2, 3, 4, 1])
  })

  it('lista vazia e de um item', () => {
    expect(shuffle([], FIRST)).toEqual([])
    expect(shuffle(['x'], FIRST)).toEqual(['x'])
  })
})

describe('itemsForMode (regras de Quiz, §4.3 e §4.4)', () => {
  it('todos, os erros pendentes ou um grupo', () => {
    expect(itemsForMode(CLASSIFY, { kind: 'all' })).toEqual(['a', 'b', 'c'])
    expect(itemsForMode(CLASSIFY, { kind: 'wrong' })).toEqual(['b'])
    expect(itemsForMode(choice(true), { kind: 'group', group: 'G2' })).toEqual(['b'])
    expect(itemsForMode(CLASSIFY, { kind: 'group', group: 'G2' })).toEqual([])
  })
})

describe('startQuizRun (§3.2 e §4.4)', () => {
  it('sorteia a fila e, sem ordem fixa, as opções', () => {
    const run = startQuizRun(choice(false), ['a', 'b'], FIRST)
    expect(run.queue).toEqual(['b', 'a'])
    expect(run.optionOrders.a).toEqual(['2', '3', '1'])
    expect(run).toMatchObject({ index: 0, records: [], draft: EMPTY_DRAFT })
  })

  it('com ordem fixa, as opções ficam na ordem do item; no classificar, não há opções', () => {
    expect(startQuizRun(choice(true), ['a'], FIRST).optionOrders).toEqual({ a: ['1', '2', '3'] })
    expect(startQuizRun(CLASSIFY, ['a', 'b'], FIRST).optionOrders).toEqual({})
  })
})

describe('responder e seguir (§5.2 e §5.3)', () => {
  const start: QuizRun = {
    queue: ['a', 'b'],
    index: 0,
    records: [],
    optionOrders: {},
    draft: EMPTY_DRAFT,
  }

  it('só segue depois da resposta, e o último acaba a rodada', () => {
    expect(advanceRun(start)).toBe(start)
    expect(runProgress(start)).toBe(0)
    const answered = recordAnswer(start, record('a', 'P', 'P'))
    expect(currentRecord(answered)?.itemId).toBe('a')
    expect(runProgress(answered)).toBe(50)
    const second = advanceRun(answered)
    expect(second && currentItemId(second)).toBe('b')
    expect(second && isLastItem(second)).toBe(true)
    const done = second && recordAnswer(second, record('b', 'D', 'P'))
    expect(done && runProgress(done)).toBe(100)
    expect(done && advanceRun(done)).toBeNull()
  })

  it('ignora a resposta de outro item ou repetida', () => {
    expect(recordAnswer(start, record('b', 'P', 'P'))).toBe(start)
    const answered = recordAnswer(start, record('a', 'P', 'P'))
    expect(recordAnswer(answered, record('a', 'D', 'P'))).toBe(answered)
  })

  it('fila vazia não tem progresso', () => {
    expect(runProgress({ ...start, queue: [] })).toBe(0)
  })
})

describe('marcar, cortar e confirmar (§5.6)', () => {
  const OPTIONS = ['P', 'D', 'O']
  const start: QuizRun = {
    queue: ['a', 'b'],
    index: 0,
    records: [],
    optionOrders: {},
    draft: EMPTY_DRAFT,
  }

  it('marcar troca a marcada, e marcar de novo desmarca; nada disso corrige', () => {
    const marked = selectOption(start, 'P', OPTIONS)
    expect(marked.draft.selected).toBe('P')
    expect(canConfirm(marked)).toBe(true)
    expect(currentRecord(marked)).toBeUndefined()
    const switched = selectOption(marked, 'D', OPTIONS)
    expect(switched.draft.selected).toBe('D')
    expect(optionAppearance(switched, 'D')).toBe('selected')
    expect(optionAppearance(switched, 'P')).toBe('idle')
    const cleared = selectOption(switched, 'D', OPTIONS)
    expect(cleared.draft.selected).toBeNull()
    expect(canConfirm(cleared)).toBe(false)
  })

  it('cortar risca e desfaz; cortar a marcada a desmarca; a cortada não se marca', () => {
    const marked = selectOption(start, 'P', OPTIONS)
    const cut = cutOption(marked, 'P', OPTIONS)
    expect(cut.draft).toEqual({ selected: null, cut: ['P'] })
    expect(optionAppearance(cut, 'P')).toBe('cut')
    expect(selectOption(cut, 'P', OPTIONS)).toBe(cut)
    const both = cutOption(selectOption(cut, 'D', OPTIONS), 'O', OPTIONS)
    expect(both.draft).toEqual({ selected: 'D', cut: ['P', 'O'] })
    const uncut = cutOption(both, 'P', OPTIONS)
    expect(uncut.draft).toEqual({ selected: 'D', cut: ['O'] })
    expect(optionAppearance(uncut, 'P')).toBe('idle')
  })

  it('resposta que o item não tem não muda nada', () => {
    expect(selectOption(start, 'Z', OPTIONS)).toBe(start)
    expect(cutOption(start, 'Z', OPTIONS)).toBe(start)
  })

  it('a correção trava o item: a certa, a errada e os cortes continuam riscados', () => {
    const ready = cutOption(selectOption(start, 'D', OPTIONS), 'O', OPTIONS)
    const answered = recordAnswer(ready, record('a', 'D', 'P'))
    expect(answered.draft).toEqual({ selected: null, cut: ['O'] })
    expect(canConfirm(answered)).toBe(false)
    expect(optionAppearance(answered, 'P')).toBe('correct')
    expect(optionAppearance(answered, 'D')).toBe('wrong')
    expect(optionAppearance(answered, 'O')).toBe('cut')
    expect(selectOption(answered, 'P', OPTIONS)).toBe(answered)
    expect(cutOption(answered, 'P', OPTIONS)).toBe(answered)
  })

  it('o item seguinte começa sem marcação e sem os cortes do anterior', () => {
    const ready = cutOption(selectOption(start, 'D', OPTIONS), 'O', OPTIONS)
    const next = advanceRun(recordAnswer(ready, record('a', 'D', 'D')))
    expect(next?.draft).toEqual(EMPTY_DRAFT)
    expect(next && optionAppearance(next, 'O')).toBe('idle')
  })

  it('depois do último item, nada se confirma', () => {
    expect(canConfirm({ ...start, index: 2, draft: { selected: 'P', cut: [] } })).toBe(false)
  })
})

describe('resultado (§7)', () => {
  const records = [
    record('a', 'P', 'P'),
    record('b', 'D', 'P'),
    record('c', 'D', 'D'),
    record('d', 'P', 'D'),
    record('e', 'P', 'D'),
  ]

  it('acertos, porcentagem e erros', () => {
    expect(countCorrect(records)).toBe(2)
    expect(percentOf(2, 5)).toBe(40)
    expect(percentOf(1, 0)).toBe(0)
    expect(wrongRecords(records).map((entry) => entry.itemId)).toEqual(['b', 'd', 'e'])
  })

  it('onde confundiu: lista certa × lista marcada', () => {
    expect(buildConfusion(records, CLASSIFY.lists)).toEqual([
      { key: 'P', label: 'Princípios', total: 2, correct: 1, marked: [1, 1] },
      { key: 'D', label: 'Diretrizes', total: 3, correct: 1, marked: [2, 1] },
    ])
  })

  it('acerto por grupo, na ordem do quiz, só os que a rodada teve', () => {
    const groupOf = new Map([
      ['a', 'G2'],
      ['b', 'G1'],
      ['c', 'G2'],
    ])
    expect(buildGroupScores(records.slice(0, 3), groupOf, ['G1', 'G2', 'G3'])).toEqual([
      { group: 'G1', total: 1, correct: 0 },
      { group: 'G2', total: 2, correct: 2 },
    ])
  })
})

describe('answerLabel e currentOptions', () => {
  it('classificar: o nome da lista e as chaves', () => {
    expect(answerLabel(CLASSIFY, 'D')).toBe('Diretriz')
    expect(answerLabel(CLASSIFY, 'Z')).toBe('Z')
    const run = startQuizRun(CLASSIFY, ['a'], FIRST)
    expect(currentOptions(CLASSIFY, run)).toEqual(['P', 'D'])
    expect(itemOptions(CLASSIFY, {}, undefined)).toEqual([])
  })

  it('escolher: a opção e a ordem da rodada', () => {
    const detail = choice(false)
    expect(answerLabel(detail, '2')).toBe('2')
    const run = startQuizRun(detail, ['a'], FIRST)
    expect(currentOptions(detail, run)).toEqual(['2', '3', '1'])
    expect(currentOptions(detail, { ...run, index: 5 })).toEqual([])
  })
})
