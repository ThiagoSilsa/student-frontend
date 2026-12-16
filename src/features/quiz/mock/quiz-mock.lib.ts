// Mocks
import { isInScope } from '#/shared/mocks/demo-world'

// Lib
import { buildDisciplineScheme } from '#/shared/lib/course-syllabus.lib'
import type { DisciplineScheme } from '#/shared/lib/course-syllabus.lib'

// Types
import type { QuizAnswer } from '#/shared/types/student-activity.types'
import type {
  ChoiceQuizItem,
  ClassifyQuizItem,
  Quiz,
  StudyCatalog,
} from '#/shared/types/study-catalog.types'
import type {
  QuizBreakdownLine,
  QuizCorrection,
  QuizDetail,
  QuizItemState,
  QuizList,
  QuizStats,
} from '../types/quiz.types'

/*
  O Quiz da demonstração (regras de Quiz), calculado do catálogo e das
  respostas do aluno. Funções puras: a rota de mock só junta as peças. É a
  especificação do cálculo no `student-backend` (ADR 0005, decisão 4).
*/

/** Um item de qualquer dos dois tipos. */
export type AnyQuizItem = ClassifyQuizItem | ChoiceQuizItem

/** O estado de um item que o aluno nunca respondeu. */
const UNSEEN: QuizItemState = { attempts: 0, mastered: false, pendingError: false }

/**
 * O estado do aluno em cada item do quiz (§6.2): quantas respostas, e se a
 * última foi certa (domina) ou errada (erro pendente).
 *
 * @param quiz - O quiz.
 * @param answers - As respostas do aluno a todos os quizzes (globais, §6.1).
 * @returns O estado por id de item; o item sem resposta não aparece.
 */
export function buildItemStates(
  quiz: Quiz,
  answers: readonly QuizAnswer[],
): Map<string, QuizItemState> {
  const states = new Map<string, QuizItemState>()
  const ordered = answers
    .filter((answer) => answer.quizId === quiz.id)
    .sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))
  for (const answer of ordered) {
    const previous = states.get(answer.itemId) ?? UNSEEN
    states.set(answer.itemId, {
      attempts: previous.attempts + 1,
      mastered: answer.correct,
      pendingError: !answer.correct,
    })
  }
  return states
}

/**
 * Os números do aluno num quiz (§4.1). Respostas a itens que saíram do quiz
 * não contam.
 *
 * @param quiz - O quiz.
 * @param states - O estado de cada item.
 * @returns Itens, vistos, dominados, erros pendentes e respostas.
 */
export function quizStatsOf(quiz: Quiz, states: Map<string, QuizItemState>): QuizStats {
  const known = quiz.items.map((item) => states.get(item.id) ?? UNSEEN)
  return {
    itemCount: quiz.items.length,
    seen: known.filter((state) => state.attempts > 0).length,
    mastered: known.filter((state) => state.mastered).length,
    pendingErrors: known.filter((state) => state.pendingError).length,
    answers: known.reduce((total, state) => total + state.attempts, 0),
  }
}

/** A posição das disciplinas fora do edital: depois de qualquer seção. */
const OUT_OF_SYLLABUS_ORDER = 1000

/** Uma disciplina na lista de quizzes: o id, o nome e a posição. */
type QuizDiscipline = { id: string; name: string; order: number }

/**
 * A disciplina do quiz na tela (§2.8; cursos e recorte, §5.18): com curso,
 * a seção do edital que cobra o assunto principal do quiz (o primeiro); sem
 * curso, ou com o assunto fora do edital, a disciplina do sistema do quiz.
 *
 * @param catalog - Catálogo.
 * @param scheme - A vista das disciplinas do curso.
 * @param quiz - O quiz.
 * @returns A disciplina, ou `null` quando nem o catálogo a tem.
 */
export function quizDisciplineOf(
  catalog: Pick<StudyCatalog, 'disciplines'>,
  scheme: DisciplineScheme,
  quiz: Pick<Quiz, 'disciplineId' | 'topicIds'>,
): QuizDiscipline | null {
  const fromSyllabus = scheme.disciplineOf(quiz.topicIds[0])
  if (fromSyllabus && scheme.courseId !== null && !fromSyllabus.outOfSyllabus) {
    return fromSyllabus
  }
  const system = catalog.disciplines.find((discipline) => discipline.id === quiz.disciplineId)
  if (!system) return null
  // Com curso, fora do edital: depois das seções (cursos e recorte, §5.18).
  const after = scheme.courseId === null ? 0 : OUT_OF_SYLLABUS_ORDER
  return { id: system.id, name: system.name, order: after + system.order }
}

/**
 * Os quizzes do curso por disciplina: as do edital do curso, na ordem dele
 * (§2.2 e §2.8); no grupo, na ordem do catálogo. Sem curso, os de todo o
 * catálogo, pelas disciplinas do sistema (§2.6).
 *
 * @param catalog - Catálogo.
 * @param courseId - Curso ativo, ou `null` sem curso.
 * @param answers - As respostas do aluno.
 * @returns A lista agrupada.
 */
export function buildQuizList(
  catalog: StudyCatalog,
  courseId: string | null,
  answers: readonly QuizAnswer[],
): QuizList {
  const scheme = buildDisciplineScheme(catalog, courseId)
  const groups = new Map<string, { discipline: QuizDiscipline; quizzes: Quiz[] }>()
  for (const quiz of catalog.quizzes.filter((item) => isInScope(item, courseId))) {
    const discipline = quizDisciplineOf(catalog, scheme, quiz)
    if (!discipline) continue
    const group = groups.get(discipline.id) ?? { discipline, quizzes: [] }
    group.quizzes.push(quiz)
    groups.set(discipline.id, group)
  }
  return {
    data: [...groups.values()]
      .sort((a, b) => a.discipline.order - b.discipline.order)
      .map(({ discipline, quizzes }) => ({
        disciplineId: discipline.id,
        disciplineName: discipline.name,
        quizzes: quizzes.map((quiz) => ({
          id: quiz.id,
          kind: quiz.kind,
          name: quiz.name,
          title: quiz.title,
          about: quiz.about,
          stats: quizStatsOf(quiz, buildItemStates(quiz, answers)),
        })),
      })),
  }
}

/**
 * O domínio por lista (classificar) ou por grupo (escolher), na ordem das
 * listas e dos grupos no quiz (§4.3).
 */
function breakdownOf(quiz: Quiz, states: Map<string, QuizItemState>): QuizBreakdownLine[] {
  const lines =
    quiz.kind === 'classify'
      ? quiz.lists.map((list) => ({
          key: list.key,
          label: list.plural,
          items: quiz.items.filter((item) => item.answer === list.key),
        }))
      : [...new Set(quiz.items.map((item) => item.group))].map((group) => ({
          key: group,
          label: group,
          items: quiz.items.filter((item) => item.group === group),
        }))
  return lines
    .filter((line) => line.items.length > 0)
    .map((line) => ({
      key: line.key,
      label: line.label,
      itemCount: line.items.length,
      mastered: line.items.filter((item) => states.get(item.id)?.mastered).length,
    }))
}

/**
 * O quiz sem as respostas (ADR 0005, decisão 4), com o estado do aluno em
 * cada item e o domínio por lista ou grupo (§4).
 *
 * @param catalog - Catálogo.
 * @param quiz - O quiz.
 * @param answers - As respostas do aluno.
 * @param courseId - O curso ativo, para a disciplina do edital (§2.8); `null`, a do sistema.
 * @returns O quiz para a tela.
 */
export function buildQuizDetail(
  catalog: StudyCatalog,
  quiz: Quiz,
  answers: readonly QuizAnswer[],
  courseId: string | null = null,
): QuizDetail {
  const states = buildItemStates(quiz, answers)
  const stateOf = (id: string) => states.get(id) ?? UNSEEN
  const base = {
    id: quiz.id,
    name: quiz.name,
    title: quiz.title,
    about: quiz.about,
    description: quiz.description,
    fixedOptionOrder: quiz.fixedOptionOrder,
    disciplineName:
      quizDisciplineOf(catalog, buildDisciplineScheme(catalog, courseId), quiz)?.name ?? quiz.about,
    guide: quiz.guide,
    stats: quizStatsOf(quiz, states),
    breakdown: breakdownOf(quiz, states),
  }
  if (quiz.kind === 'classify') {
    return {
      ...base,
      kind: 'classify',
      prompt: quiz.prompt,
      lists: quiz.lists,
      items: quiz.items.map((item) => ({ id: item.id, text: item.text, state: stateOf(item.id) })),
    }
  }
  return {
    ...base,
    kind: 'choice',
    items: quiz.items.map((item) => ({
      id: item.id,
      group: item.group,
      context: item.context,
      prompt: item.prompt,
      options: item.options,
      state: stateOf(item.id),
    })),
  }
}

/**
 * O item do quiz.
 *
 * @param quiz - O quiz.
 * @param itemId - O item.
 * @returns O item, ou `undefined`.
 */
export function findQuizItem(quiz: Quiz, itemId: string): AnyQuizItem | undefined {
  return (quiz.items as AnyQuizItem[]).find((item) => item.id === itemId)
}

/**
 * Se a resposta é uma das possíveis: uma lista do quiz (classificar) ou uma
 * opção do item (escolher).
 *
 * @param quiz - O quiz.
 * @param item - O item.
 * @param answer - O que o aluno mandou.
 * @returns Se vale.
 */
export function isPossibleAnswer(quiz: Quiz, item: AnyQuizItem, answer: string): boolean {
  if (quiz.kind === 'classify') return quiz.lists.some((list) => list.key === answer)
  return 'options' in item && item.options.includes(answer)
}

/** O que a correção precisa. */
export type CorrectionInput = {
  quiz: Quiz
  item: AnyQuizItem
  given: string
  /** As respostas do aluno, já com esta. */
  answers: readonly QuizAnswer[]
}

/**
 * A correção de um item (§5.2): a resposta certa, o artigo e a dica; os
 * gêmeos (classificar) ou o trecho, a doutrina e o porquê das outras opções
 * (escolher); e o histórico do aluno no item, contando esta resposta.
 *
 * @param input - Quiz, item, resposta e histórico.
 * @returns A correção.
 */
export function buildQuizCorrection(input: CorrectionInput): QuizCorrection {
  const { quiz, item, given, answers } = input
  const mine = answers.filter((answer) => answer.quizId === quiz.id && answer.itemId === item.id)
  const history = {
    attempts: mine.length,
    correctCount: mine.filter((answer) => answer.correct).length,
  }
  const base = { itemId: item.id, given, answer: item.answer, correct: given === item.answer }

  if ('text' in item) {
    const twins = item.twinIds
      .map((twinId) => findQuizItem(quiz, twinId))
      .filter((twin): twin is ClassifyQuizItem => twin !== undefined && 'text' in twin)
      .map((twin) => ({ text: twin.text, article: twin.article, answer: twin.answer }))
    return {
      ...base,
      article: item.article,
      hint: item.hint,
      twins,
      excerpts: [],
      doctrine: null,
      wrongOptions: [],
      history,
    }
  }
  return {
    ...base,
    article: item.article,
    hint: item.hint ?? null,
    twins: [],
    excerpts: item.excerpts,
    doctrine: item.doctrine ?? null,
    wrongOptions: item.wrongOptions,
    history,
  }
}
