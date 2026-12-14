import { z } from 'zod'

/*
  O ranking semanal de um curso (regras de Ranking; ADR 0004, adendo do
  ranking): o contrato de `GET /ranking?courseId=&week=`.
*/

/** Uma semana: em andamento (parcial) ou fechada (§4.1). */
export const rankingWeekSchema = z.object({
  /** A segunda-feira, `AAAA-MM-DD`. */
  start: z.iso.date(),
  /** O domingo, `AAAA-MM-DD`. */
  end: z.iso.date(),
  status: z.enum(['partial', 'closed']),
  /** O fechamento: a segunda seguinte, 0h de Brasília. */
  closesAt: z.iso.datetime(),
})

/** Uma linha do ranking (§5.2). O nome já vem abreviado (§5.3). */
export const rankingEntrySchema = z.object({
  position: z.int().positive(),
  name: z.string(),
  correct: z.int().nonnegative(),
  answered: z.int().nonnegative(),
  /** É o próprio aluno: a tela mostra "Você" (§5.3). */
  isMe: z.boolean(),
})

/** O ranking de uma semana num curso. */
export const rankingSchema = z.object({
  courseId: z.uuid(),
  week: rankingWeekSchema,
  /** As semanas que o aluno pode ver, da mais recente à mais antiga (§4.1). */
  weeks: z.array(rankingWeekSchema).min(1),
  entries: z.array(rankingEntrySchema),
  /** A posição do aluno (§5.1). */
  me: z.object({
    position: z.int().positive(),
    total: z.int().positive(),
    correct: z.int().nonnegative(),
    answered: z.int().nonnegative(),
    gapToNext: z.int().positive().nullable(),
  }),
})
