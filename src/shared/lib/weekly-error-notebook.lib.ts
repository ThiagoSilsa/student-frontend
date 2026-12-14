// Lib
import { addCivilDays, brasiliaInstant, brasiliaWeekKey } from './brasilia-week.lib'

// Types
import type { QuestionAnswer } from '../types/student-activity.types'

/*
  O caderno de erros semanal (regras de Cadernos, §5; ADR 0004, decisão 4).

  É a especificação da tarefa agendada do `student-backend`: na virada de
  domingo para segunda (0h de Brasília), cada aluno com erro na semana que
  acabou ganha um caderno com as questões erradas de segunda 0h a domingo
  23h59min59s, sem repetir, da errada por último à errada primeiro. Semana
  sem erro não gera caderno. A semana é a de Brasília (`brasilia-week.lib`),
  esteja o aluno onde estiver.

  O protótipo não tem tarefa: as rotas de mock chamam esta lib na leitura.
  Como a semana fechada não recebe resposta nova, o resultado é o mesmo que a
  tarefa gravaria.
*/

/** O que a tarefa grava para uma semana. */
export type WeeklyErrorNotebookContent = {
  /** A segunda-feira da semana, `AAAA-MM-DD` (é a chave da semana). */
  weekStart: string
  /** O domingo da semana, `AAAA-MM-DD`. */
  weekEnd: string
  /** O fechamento: segunda seguinte, 0h de Brasília, em ISO. */
  closedAt: string
  /** As questões erradas, sem repetir, da errada por último à errada primeiro (§5.2). */
  questionIds: string[]
}

/**
 * O domingo da semana, para o nome do caderno ("Erros da semana de 07/12 a
 * 13/12", §5.4).
 *
 * @param weekStart - A segunda-feira, `AAAA-MM-DD`.
 * @returns O domingo, `AAAA-MM-DD`.
 */
export function weekEndOf(weekStart: string): string {
  return addCivilDays(weekStart, 6)
}

/**
 * As questões erradas, sem repetir, da errada por último à errada primeiro
 * (§5.2). Questão errada e depois acertada entra mesmo assim. No mesmo
 * instante (as respostas de um simulado entregue), vale a ordem da lista.
 *
 * @param answers - As respostas, todas da mesma semana.
 * @returns Os ids das questões.
 */
export function orderedWrongQuestionIds(answers: readonly QuestionAnswer[]): string[] {
  const wrong = answers
    .map((answer, index) => ({ answer, index }))
    .filter(({ answer }) => !answer.correct)
    .sort((a, b) => b.answer.answeredAt.localeCompare(a.answer.answeredAt) || a.index - b.index)
  return [...new Set(wrong.map(({ answer }) => answer.questionId))]
}

/**
 * O caderno de uma semana (§5.1 a §5.4).
 *
 * @param answers - As respostas do aluno, de qualquer origem e semana.
 * @param weekStart - A segunda-feira da semana, `AAAA-MM-DD`.
 * @returns O caderno, ou `null` na semana sem erro (§5.3).
 */
export function buildWeeklyErrorNotebook(
  answers: readonly QuestionAnswer[],
  weekStart: string,
): WeeklyErrorNotebookContent | null {
  const ofWeek = answers.filter(
    (answer) => brasiliaWeekKey(new Date(answer.answeredAt)) === weekStart,
  )
  const questionIds = orderedWrongQuestionIds(ofWeek)
  if (questionIds.length === 0) return null
  return {
    weekStart,
    weekEnd: weekEndOf(weekStart),
    closedAt: brasiliaInstant(addCivilDays(weekStart, 7), 0).toISOString(),
    questionIds,
  }
}

/**
 * Os cadernos de todas as semanas já fechadas no instante, da semana mais
 * recente à mais antiga (§5.5). A semana em andamento fica de fora (§5.6).
 *
 * @param answers - As respostas do aluno.
 * @param now - O instante de referência.
 * @returns Os cadernos das semanas fechadas com erro.
 */
export function closedWeeklyErrorNotebooks(
  answers: readonly QuestionAnswer[],
  now: Date,
): WeeklyErrorNotebookContent[] {
  const currentWeek = brasiliaWeekKey(now)
  const byWeek = new Map<string, QuestionAnswer[]>()
  for (const answer of answers) {
    const week = brasiliaWeekKey(new Date(answer.answeredAt))
    if (week >= currentWeek) continue
    const list = byWeek.get(week) ?? []
    list.push(answer)
    byWeek.set(week, list)
  }
  return [...byWeek.keys()]
    .sort((a, b) => b.localeCompare(a))
    .map((week) => buildWeeklyErrorNotebook(byWeek.get(week) ?? [], week))
    .filter((notebook): notebook is WeeklyErrorNotebookContent => notebook !== null)
}

/**
 * Quantas questões o aluno já errou na semana em andamento, sem repetir: o
 * caderno do próximo fechamento (§5.6).
 *
 * @param answers - As respostas do aluno.
 * @param now - O instante de referência.
 * @returns A semana em andamento e as questões erradas nela até o instante.
 */
export function currentWeekErrors(
  answers: readonly QuestionAnswer[],
  now: Date,
): { weekStart: string; wrongQuestions: number } {
  const weekStart = brasiliaWeekKey(now)
  // Toda resposta da semana conta, mesmo a gravada depois do instante: o
  // Início ancora o relógio no carregamento, e Cadernos usa o relógio real.
  const ofWeek = answers.filter(
    (answer) => brasiliaWeekKey(new Date(answer.answeredAt)) === weekStart,
  )
  return { weekStart, wrongQuestions: orderedWrongQuestionIds(ofWeek).length }
}
