// Lib
import { addCivilDays, brasiliaInstant, brasiliaWeekKey } from './brasilia-week.lib'

// Types
import type { QuestionAnswer } from '../types/student-activity.types'

/*
  O ranking semanal (regras de Ranking; ADR 0004, adendo do ranking).

  É a especificação da tarefa agendada do `student-backend`: na virada de
  domingo para segunda (0h de Brasília), junto com o caderno de erros, cada
  curso ganha a foto da semana que acabou, com o placar e a posição de cada
  aluno matriculado. A semana em andamento é a parcial, calculada na hora com
  as mesmas regras.

  O protótipo não tem tarefa: as rotas de mock (Ranking e o card do Início)
  chamam esta lib na leitura.
*/

/** Quantas semanas fechadas o aluno pode ver, além da em andamento (§4.1; D30). */
export const RANKING_PAST_WEEKS = 12

/** O placar de uma semana: acertos e respostas nas questões do curso (§3.1). */
export type RankingScore = { correct: number; answered: number }

/** Uma linha do ranking, com a posição (§3.3). */
export type Ranked<T> = T & { position: number }

/**
 * A taxa de acerto de um placar, de 0 a 1; zero sem resposta (§3.2).
 *
 * @param score - O placar.
 * @returns A taxa.
 */
export function accuracyOf(score: RankingScore): number {
  return score.answered > 0 ? score.correct / score.answered : 0
}

/**
 * Compara dois placares (§3.1 e §3.2): mais acertos primeiro; no empate, a
 * maior taxa. Com os mesmos acertos, a taxa maior é a de menos respostas, e a
 * comparação fica nos inteiros, sem arredondar a divisão. Sem acerto, a taxa
 * dos dois é zero e eles empatam, respondam quanto responderem.
 *
 * @param a - Um placar.
 * @param b - O outro.
 * @returns Negativo se `a` vem antes, positivo se `b` vem antes, zero no empate.
 */
export function compareScores(a: RankingScore, b: RankingScore): number {
  if (a.correct !== b.correct) return b.correct - a.correct
  if (a.correct === 0) return 0
  return a.answered - b.answered
}

/**
 * Ordena e dá a posição (§3.3): empate em acertos e taxa divide a posição, e a
 * seguinte pula ("1, 2, 2, 4"). Dentro do empate, a ordem é a de `tieBreak`.
 *
 * @param scores - Os placares.
 * @param tieBreak - A ordem dentro do empate (o nome, na tela).
 * @returns Os placares com a posição, na ordem do ranking.
 */
export function rankScores<T extends RankingScore>(
  scores: readonly T[],
  tieBreak: (a: T, b: T) => number = () => 0,
): Ranked<T>[] {
  const sorted = [...scores].sort((a, b) => compareScores(a, b) || tieBreak(a, b))
  let position = 0
  return sorted.map((score, index) => {
    if (index === 0 || compareScores(sorted[index - 1], score) !== 0) position = index + 1
    return { ...score, position }
  })
}

/**
 * A posição de um placar entre os outros (§3.3 e §3.4), sem montar a lista:
 * o que o card do Início precisa.
 *
 * @param others - Os placares dos outros alunos do curso.
 * @param mine - O placar do aluno.
 * @returns A posição, o total de alunos e quantos acertos faltam para subir
 * (nulo para quem está em primeiro).
 */
export function positionAmong(
  others: readonly RankingScore[],
  mine: RankingScore,
): { position: number; total: number; gapToNext: number | null } {
  const ahead = others.filter((score) => compareScores(score, mine) < 0)
  return {
    position: ahead.length + 1,
    total: others.length + 1,
    gapToNext: gapToNextOf(ahead, mine),
  }
}

/**
 * Quantos acertos faltam para alcançar o placar logo acima (§3.4): o menor
 * número de acertos entre os que estão na frente, menos os do aluno, ao menos
 * 1 (quem está na frente só pela taxa pede 1 acerto a mais).
 *
 * @param ahead - Os placares à frente do aluno.
 * @param mine - O placar do aluno.
 * @returns Os acertos que faltam, ou nulo sem ninguém à frente.
 */
export function gapToNextOf(ahead: readonly RankingScore[], mine: RankingScore): number | null {
  if (ahead.length === 0) return null
  const nearest = Math.min(...ahead.map((score) => score.correct))
  return Math.max(1, nearest - mine.correct)
}

/**
 * O placar de um aluno numa semana, nas questões do curso (§3.1): toda
 * resposta conta, também a repetida, de qualquer origem.
 *
 * @param input - As respostas do aluno, as questões do curso, a semana
 * (`AAAA-MM-DD` da segunda) e até quando contar (a semana em andamento para no
 * instante de agora).
 * @returns Acertos e respostas.
 */
export function weeklyScoreOf(input: {
  answers: readonly QuestionAnswer[]
  courseQuestionIds: ReadonlySet<string>
  weekStart: string
  until: Date
}): RankingScore {
  const from = brasiliaInstant(input.weekStart, 0).getTime()
  const end = Math.min(
    brasiliaInstant(addCivilDays(input.weekStart, 7), 0).getTime(),
    input.until.getTime() + 1,
  )
  let correct = 0
  let answered = 0
  for (const answer of input.answers) {
    if (!input.courseQuestionIds.has(answer.questionId)) continue
    const at = new Date(answer.answeredAt).getTime()
    if (at < from || at >= end) continue
    answered += 1
    if (answer.correct) correct += 1
  }
  return { correct, answered }
}

/**
 * As semanas que o aluno pode ver (§4.1): a em andamento e as anteriores, da
 * mais recente à mais antiga.
 *
 * @param now - O instante de referência.
 * @param pastWeeks - Quantas semanas fechadas.
 * @returns As segundas-feiras, `AAAA-MM-DD`.
 */
export function rankingWeeks(now: Date, pastWeeks: number = RANKING_PAST_WEEKS): string[] {
  const current = brasiliaWeekKey(now)
  return Array.from({ length: pastWeeks + 1 }, (_, index) => addCivilDays(current, -7 * index))
}

/**
 * A semana pedida, se for uma das que o aluno pode ver; senão, a em
 * andamento (§4.3).
 *
 * @param requested - A semana pedida, ou nada.
 * @param now - O instante de referência.
 * @returns A segunda-feira da semana, `AAAA-MM-DD`.
 */
export function resolveRankingWeek(requested: string | null | undefined, now: Date): string {
  const weeks = rankingWeeks(now)
  return requested && weeks.includes(requested) ? requested : weeks[0]
}

/**
 * O fechamento de uma semana (§4.1): a segunda seguinte, 0h de Brasília.
 *
 * @param weekStart - A segunda-feira, `AAAA-MM-DD`.
 * @returns O instante, em ISO.
 */
export function weekClosesAt(weekStart: string): string {
  return brasiliaInstant(addCivilDays(weekStart, 7), 0).toISOString()
}

/**
 * O nome que o ranking mostra de outro aluno (§5.3): o primeiro nome e a
 * inicial do último sobrenome, sem o nome inteiro.
 *
 * @param fullName - O nome completo.
 * @returns Ex.: "Ana S.".
 */
export function rankingDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0]
  const last = parts[parts.length - 1]
  return `${parts[0]} ${last.charAt(0).toLocaleUpperCase('pt-BR')}.`
}
