// Lib
import { addCivilDays } from '#/shared/lib/brasilia-week.lib'
import {
  gapToNextOf,
  rankScores,
  rankingDisplayName,
  rankingWeeks,
  weekClosesAt,
  weeklyScoreOf,
} from '#/shared/lib/weekly-ranking.lib'

// Types
import type { WeeklyScore } from '#/shared/types/community.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'
import type { Ranking, RankingWeek } from '../types/ranking.types'

/*
  O ranking de uma semana num curso (regras de Ranking), montado na leitura
  com a lib do ranking semanal, que é a especificação da tarefa agendada (ADR
  0004, adendo do ranking). Funções puras: a rota só junta as peças.
*/

/**
 * Uma semana, com a situação no instante (§4.1).
 *
 * @param start - A segunda-feira, `AAAA-MM-DD`.
 * @param now - O instante de referência.
 * @returns A semana.
 */
export function toRankingWeek(start: string, now: Date): RankingWeek {
  const closesAt = weekClosesAt(start)
  return {
    start,
    end: addCivilDays(start, 6),
    status: new Date(closesAt).getTime() <= now.getTime() ? 'closed' : 'partial',
    closesAt,
  }
}

/** O que o ranking precisa. */
export interface RankingInput {
  catalog: StudyCatalog
  courseId: string
  /** A semana, já resolvida (`resolveRankingWeek`). */
  weekStart: string
  /** O placar dos outros alunos do curso nessa semana. */
  crowd: readonly WeeklyScore[]
  /** O aluno: o id, o nome e as respostas (de qualquer curso). */
  student: { id: string; name: string; answers: readonly QuestionAnswer[] }
  /** O relógio real (§2.2). */
  now: Date
}

/**
 * O ranking de uma semana (§3 e §5): o aluno e a turma, na ordem, com a
 * posição dividida no empate e os nomes abreviados.
 *
 * @param input - Catálogo, curso, semana, turma, aluno e instante.
 * @returns O ranking.
 */
export function buildRanking(input: RankingInput): Ranking {
  const { catalog, courseId, weekStart, now, student } = input
  const courseQuestionIds = new Set(
    catalog.questions
      .filter((question) => question.courseIds.includes(courseId))
      .map((question) => question.id),
  )
  const mine = weeklyScoreOf({ answers: student.answers, courseQuestionIds, weekStart, until: now })
  const rows = [
    ...input.crowd.map((score) => ({
      id: score.studentId,
      name: rankingDisplayName(score.name),
      correct: score.correct,
      answered: score.answered,
      isMe: false,
    })),
    { id: student.id, name: rankingDisplayName(student.name), ...mine, isMe: true },
  ]
  const ranked = rankScores(rows, (a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  const me = ranked.find((row) => row.isMe) ?? { position: ranked.length, ...mine }
  const ahead = ranked.filter((row) => row.position < me.position)

  return {
    courseId,
    week: toRankingWeek(weekStart, now),
    weeks: rankingWeeks(now).map((start) => toRankingWeek(start, now)),
    entries: ranked.map(({ position, name, correct, answered, isMe }) => ({
      position,
      name,
      correct,
      answered,
      isMe,
    })),
    me: {
      position: me.position,
      total: ranked.length,
      correct: mine.correct,
      answered: mine.answered,
      gapToNext: gapToNextOf(ahead, mine),
    },
  }
}
