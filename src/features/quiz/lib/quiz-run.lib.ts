// Types
import type { AlternativeAppearance } from '#/shared/components/question-view'
import type { QuizCorrection, QuizDetail, QuizListOption } from '../types/quiz.types'

/*
  A rodada do quiz (regras de Quiz, §4.4, §5 e §7). Vive na página, e não no
  servidor: a fila sorteada, a ordem das opções, o que o aluno marcou e
  cortou no item na tela (§5.6) e as correções que chegaram. As respostas vão
  ao servidor uma a uma, na confirmação (ADR 0005, decisão 4 e adendo de
  2026-12-16).
*/

/** O que o aluno fez no item na tela antes de confirmar (§5.6). */
export type ItemDraft = {
  /** A resposta marcada (a chave da lista ou o texto da opção). */
  selected: string | null
  /** As respostas cortadas. */
  cut: readonly string[]
}

/** O item ainda intocado: o seguinte começa assim, sem os cortes do anterior (§5.6). */
export const EMPTY_DRAFT: ItemDraft = { selected: null, cut: [] }

/** Um número de 0 (incluso) a 1 (excluso), como o `Math.random`. */
export type RandomSource = () => number

/** Uma resposta da rodada, com a correção do servidor. */
export type RunRecord = {
  itemId: string
  correction: QuizCorrection
}

/** A rodada em andamento. */
export type QuizRun = {
  /** Os itens, na ordem sorteada (§4.4). */
  queue: string[]
  /** A posição do item na tela. */
  index: number
  /** As respostas da rodada, na ordem em que foram dadas. */
  records: RunRecord[]
  /** Escolher: as opções de cada item, na ordem da rodada (§3.2). */
  optionOrders: Record<string, string[]>
  /** A marcada e as cortadas do item na tela (§5.6). */
  draft: ItemDraft
}

/** Como a rodada começa (§4.3 e §4.4). */
export type RunMode = { kind: 'all' } | { kind: 'wrong' } | { kind: 'group'; group: string }

/**
 * Embaralha sem mudar a lista recebida (Fisher–Yates).
 *
 * @param list - A lista.
 * @param random - A fonte de sorteio.
 * @returns Uma cópia embaralhada.
 */
export function shuffle<T>(list: readonly T[], random: RandomSource = Math.random): T[] {
  const copy = [...list]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    ;[copy[index], copy[other]] = [copy[other], copy[index]]
  }
  return copy
}

/**
 * Os itens com que a rodada começa (§4.3 e §4.4): todos, os erros pendentes
 * ou um grupo (só no escolher). A ordem é a do quiz; a rodada sorteia.
 *
 * @param detail - O quiz.
 * @param mode - Todos, os erros ou um grupo.
 * @returns Os ids dos itens.
 */
export function itemsForMode(detail: QuizDetail, mode: RunMode): string[] {
  if (mode.kind === 'wrong') {
    return detail.items.filter((item) => item.state.pendingError).map((item) => item.id)
  }
  if (mode.kind === 'group') {
    return detail.kind === 'choice'
      ? detail.items.filter((item) => item.group === mode.group).map((item) => item.id)
      : []
  }
  return detail.items.map((item) => item.id)
}

/**
 * Começa a rodada (§4.4): a fila sorteada e, no escolher sem ordem fixa, a
 * ordem das opções de cada item, sorteada uma vez (§3.2).
 *
 * @param detail - O quiz.
 * @param itemIds - Os itens da rodada.
 * @param random - A fonte de sorteio.
 * @returns A rodada, na primeira posição.
 */
export function startQuizRun(
  detail: QuizDetail,
  itemIds: readonly string[],
  random: RandomSource = Math.random,
): QuizRun {
  const queue = shuffle(itemIds, random)
  const optionOrders: Record<string, string[]> = {}
  if (detail.kind === 'choice') {
    const chosen = new Set(itemIds)
    for (const item of detail.items) {
      if (!chosen.has(item.id)) continue
      optionOrders[item.id] = detail.fixedOptionOrder ? item.options : shuffle(item.options, random)
    }
  }
  return { queue, index: 0, records: [], optionOrders, draft: EMPTY_DRAFT }
}

/**
 * O item na tela.
 *
 * @param run - A rodada.
 * @returns O id, ou `undefined` depois do último.
 */
export function currentItemId(run: QuizRun): string | undefined {
  return run.queue[run.index]
}

/**
 * A resposta do item na tela, se já veio.
 *
 * @param run - A rodada.
 * @returns A resposta com a correção, ou `undefined`.
 */
export function currentRecord(run: QuizRun): RunRecord | undefined {
  const itemId = currentItemId(run)
  return itemId === undefined ? undefined : run.records.find((record) => record.itemId === itemId)
}

/**
 * Guarda a correção do item na tela (§5.2). Uma correção de outro item, ou
 * de um item já respondido, não muda nada.
 *
 * @param run - A rodada.
 * @param record - A resposta com a correção.
 * @returns A rodada nova, ou a mesma.
 */
export function recordAnswer(run: QuizRun, record: RunRecord): QuizRun {
  if (record.itemId !== currentItemId(run) || currentRecord(run)) return run
  // §5.6: a marcação vira a resposta; os cortes continuam riscados.
  return { ...run, records: [...run.records, record], draft: { ...run.draft, selected: null } }
}

/**
 * Marca uma resposta do item na tela, ou desmarca se já estava marcada
 * (§5.6). Não muda nada depois da correção, numa resposta cortada nem numa
 * que o item não tem.
 *
 * @param run - A rodada.
 * @param value - A chave da lista ou o texto da opção.
 * @param options - As respostas do item (`currentOptions`).
 * @returns A rodada nova, ou a mesma.
 */
export function selectOption(run: QuizRun, value: string, options: readonly string[]): QuizRun {
  if (currentRecord(run) || !options.includes(value) || run.draft.cut.includes(value)) return run
  return {
    ...run,
    draft: { ...run.draft, selected: run.draft.selected === value ? null : value },
  }
}

/**
 * Corta uma resposta do item na tela, ou desfaz o corte (§5.6). Cortar a
 * marcada a desmarca. Depois da correção, não se corta mais.
 *
 * @param run - A rodada.
 * @param value - A chave da lista ou o texto da opção.
 * @param options - As respostas do item (`currentOptions`).
 * @returns A rodada nova, ou a mesma.
 */
export function cutOption(run: QuizRun, value: string, options: readonly string[]): QuizRun {
  if (currentRecord(run) || !options.includes(value)) return run
  const { cut, selected } = run.draft
  if (cut.includes(value)) {
    return { ...run, draft: { ...run.draft, cut: cut.filter((item) => item !== value) } }
  }
  return {
    ...run,
    draft: { cut: [...cut, value], selected: selected === value ? null : selected },
  }
}

/**
 * Se dá para confirmar (§5.6): há uma resposta marcada e o item na tela
 * ainda não foi corrigido.
 *
 * @param run - A rodada.
 * @returns Se o "Responder" fica ativo.
 */
export function canConfirm(run: QuizRun): boolean {
  return currentItemId(run) !== undefined && !currentRecord(run) && run.draft.selected !== null
}

/**
 * Como uma resposta do item na tela aparece (§5.6): depois da correção, a
 * certa e a marcada errada, e os cortes riscados; antes, a marcada e as
 * cortadas.
 *
 * @param run - A rodada.
 * @param value - A chave da lista ou o texto da opção.
 * @returns A aparência.
 */
export function optionAppearance(run: QuizRun, value: string): AlternativeAppearance {
  const record = currentRecord(run)
  if (record) {
    if (value === record.correction.answer) return 'correct'
    if (value === record.correction.given) return 'wrong'
  } else if (run.draft.selected === value) {
    return 'selected'
  }
  return run.draft.cut.includes(value) ? 'cut' : 'idle'
}

/**
 * Se o item na tela é o último da fila (§5.3: "Ver resultado").
 *
 * @param run - A rodada.
 * @returns Se é o último.
 */
export function isLastItem(run: QuizRun): boolean {
  return run.index >= run.queue.length - 1
}

/**
 * Passa ao próximo item, só depois da resposta (§5.3).
 *
 * @param run - A rodada.
 * @returns A rodada na posição seguinte, ou `null` quando acabou.
 */
export function advanceRun(run: QuizRun): QuizRun | null {
  if (!currentRecord(run)) return run
  if (isLastItem(run)) return null
  return { ...run, index: run.index + 1, draft: EMPTY_DRAFT }
}

/**
 * A parte feita da rodada, de 0 a 100, para a barra (§5.1).
 *
 * @param run - A rodada.
 * @returns A porcentagem.
 */
export function runProgress(run: QuizRun): number {
  if (run.queue.length === 0) return 0
  const done = run.index + (currentRecord(run) ? 1 : 0)
  return Math.round((done / run.queue.length) * 100)
}

/**
 * Os acertos de um conjunto de respostas.
 *
 * @param records - As respostas.
 * @returns Quantas certas.
 */
export function countCorrect(records: readonly RunRecord[]): number {
  return records.filter((record) => record.correction.correct).length
}

/**
 * A porcentagem inteira, zero sem total.
 *
 * @param part - A parte.
 * @param total - O total.
 * @returns De 0 a 100.
 */
export function percentOf(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0
}

/** Uma linha de "Onde você confundiu" (§7). */
export type ConfusionRow = {
  key: string
  label: string
  /** Respostas a itens desta lista. */
  total: number
  correct: number
  /** Quantas vezes o aluno marcou cada lista, na ordem das listas. */
  marked: number[]
}

/**
 * "Onde você confundiu" do classificar (§7): cada lista certa numa linha, com
 * os acertos e quantas vezes o aluno marcou cada lista.
 *
 * @param records - As respostas da rodada.
 * @param lists - As listas do quiz.
 * @returns Uma linha por lista, na ordem do quiz.
 */
export function buildConfusion(
  records: readonly RunRecord[],
  lists: readonly QuizListOption[],
): ConfusionRow[] {
  return lists.map((list) => {
    const ofList = records.filter((record) => record.correction.answer === list.key)
    return {
      key: list.key,
      label: list.plural,
      total: ofList.length,
      correct: countCorrect(ofList),
      marked: lists.map(
        (other) => ofList.filter((record) => record.correction.given === other.key).length,
      ),
    }
  })
}

/** O acerto de um grupo na rodada (§7). */
export type GroupScore = { group: string; total: number; correct: number }

/**
 * A taxa de acerto de cada grupo da rodada (§7), na ordem dos grupos no quiz.
 *
 * @param records - As respostas da rodada.
 * @param groupOf - O grupo de cada item.
 * @param groups - Os grupos, na ordem do quiz.
 * @returns Os grupos que a rodada teve.
 */
export function buildGroupScores(
  records: readonly RunRecord[],
  groupOf: ReadonlyMap<string, string>,
  groups: readonly string[],
): GroupScore[] {
  return groups
    .map((group) => {
      const ofGroup = records.filter((record) => groupOf.get(record.itemId) === group)
      return { group, total: ofGroup.length, correct: countCorrect(ofGroup) }
    })
    .filter((score) => score.total > 0)
}

/**
 * As respostas erradas da rodada (§7), na ordem em que foram dadas.
 *
 * @param records - As respostas.
 * @returns As erradas.
 */
export function wrongRecords(records: readonly RunRecord[]): RunRecord[] {
  return records.filter((record) => !record.correction.correct)
}

/**
 * O nome de uma resposta para a tela: a lista (classificar) ou a própria
 * opção (escolher).
 *
 * @param detail - O quiz.
 * @param value - A chave da lista ou o texto da opção.
 * @returns O nome.
 */
export function answerLabel(detail: QuizDetail, value: string): string {
  if (detail.kind === 'choice') return value
  return detail.lists.find((list) => list.key === value)?.name ?? value
}

/**
 * As respostas possíveis do item na tela, na ordem dos botões: as listas
 * (classificar) ou as opções na ordem da rodada (escolher).
 *
 * @param detail - O quiz.
 * @param run - A rodada.
 * @returns As chaves ou os textos.
 */
export function currentOptions(detail: QuizDetail, run: QuizRun): string[] {
  return itemOptions(detail, run.optionOrders, currentItemId(run))
}

/**
 * As respostas possíveis de um item, na ordem dos botões: as listas
 * (classificar) ou as opções na ordem da rodada (escolher).
 *
 * @param detail - O quiz.
 * @param optionOrders - A ordem das opções da rodada.
 * @param itemId - O item, ou `undefined` depois do último.
 * @returns As chaves ou os textos.
 */
export function itemOptions(
  detail: QuizDetail,
  optionOrders: QuizRun['optionOrders'],
  itemId: string | undefined,
): string[] {
  if (itemId === undefined) return []
  if (detail.kind === 'classify') return detail.lists.map((list) => list.key)
  return optionOrders[itemId] ?? []
}
