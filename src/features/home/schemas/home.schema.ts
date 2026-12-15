import { z } from 'zod'

// Constants
import { STREAK_WINDOW_DAYS } from '../constants/home.constants'

/*
  O Início do aluno (regras do Início): contrato de `GET /me/home?courseId=`.
  Uma resposta só, com o que é global (meta, sequência, caderno de erros) e o
  que é do curso ativo (continuar, flashcards, ranking, simulado).
*/

/** O próximo simulado do curso (§8). */
export const homeNextMockExamSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('pending'),
    id: z.uuid(),
    name: z.string().min(1),
    questionCount: z.int().positive(),
    durationMinutes: z.int().positive(),
  }),
  z.object({
    status: z.literal('all-done'),
    name: z.string().min(1),
    correct: z.int().nonnegative(),
    total: z.int().positive(),
    finishedAt: z.iso.datetime(),
  }),
  z.object({ status: z.literal('none') }),
])

export const homeSummarySchema = z.object({
  courseId: z.uuid(),
  /** O dia de hoje em Brasília, pelo relógio da API. */
  today: z.iso.date(),
  /** §3.1: global. */
  dailyGoal: z.object({
    target: z.int().positive(),
    answeredToday: z.int().nonnegative(),
  }),
  /** §3.2 e §3.3: global. */
  streak: z.object({
    days: z.int().nonnegative(),
    studiedToday: z.boolean(),
    /**
     * Os últimos 7 dias, do mais antigo a hoje, cada um com os dias seguidos
     * com resposta até ele (0 quando o dia não teve resposta).
     */
    lastDays: z
      .array(z.object({ date: z.iso.date(), days: z.int().nonnegative() }))
      .length(STREAK_WINDOW_DAYS),
  }),
  /** §4: do curso; nulo sem resposta no curso. */
  continueStudying: z
    .object({
      topicId: z.uuid(),
      topicName: z.string().min(1),
      disciplineName: z.string().min(1),
      answeredAt: z.iso.datetime(),
    })
    .nullable(),
  /**
   * §5: do curso; `dueToday` é o que falta do lote do dia (§5.1), dividido em
   * vencidos para revisar e novos (regras de Flashcards, §4.6).
   */
  flashcards: z.object({
    dueToday: z.int().nonnegative(),
    reviewToday: z.int().nonnegative(),
    newToday: z.int().nonnegative(),
    reviewedToday: z.int().nonnegative(),
    /** §5.3: os cards que voltam em minutos e ainda não venceram, e quando o próximo vence. */
    returningCount: z.int().nonnegative(),
    nextReturnAt: z.iso.datetime().nullable(),
    deckSize: z.int().nonnegative(),
  }),
  /** §6: global. */
  errorNotebook: z.object({
    lastWeekStart: z.iso.date(),
    lastWeekEnd: z.iso.date(),
    lastWeekQuestions: z.int().nonnegative(),
    currentWeekQuestions: z.int().nonnegative(),
  }),
  /** §7: do curso, a parcial da semana. */
  ranking: z.object({
    position: z.int().positive(),
    total: z.int().positive(),
    correct: z.int().nonnegative(),
    answered: z.int().nonnegative(),
    /** Acertos que faltam para subir; nulo para quem está em primeiro. */
    gapToNext: z.int().positive().nullable(),
  }),
  /** §8: do curso. */
  nextMockExam: homeNextMockExamSchema,
})
