import { z } from 'zod'

// Schemas
import { courseSchema } from '#/shared/schemas/study-catalog.schema'

// Constants
import { WEEK_DAYS } from '../constants/home.constants'

/*
  O Início do aluno (regras do Início): contrato de `GET /me/home?courseId=`,
  com o curso opcional (§2.6; ADR 0002, adendo de 2026-12-16). Uma resposta
  só, com o que é global (meta, ritmo, sequência, caderno de erros) e o que é
  do curso ativo (o curso, a próxima ação, flashcards, ranking, simulado). Sem
  curso, as partes do curso vêm nulas e a próxima ação olha todos os cursos.
  Tudo no relógio real, em dias de Brasília (§9.1).
*/

/**
 * O curso ativo no Início (§2.3 a §2.9): os dados do concurso e o tamanho do
 * recorte, em disciplinas e assuntos da classificação global.
 */
export const homeCourseSchema = courseSchema
  .pick({
    id: true,
    kind: true,
    name: true,
    shortName: true,
    position: true,
    organization: true,
    board: true,
    notice: true,
    vacancies: true,
    salaryCents: true,
    examDate: true,
    examPostponed: true,
    schedule: true,
  })
  .extend({
    disciplineCount: z.int().nonnegative(),
    topicCount: z.int().nonnegative(),
  })

/** Um dia da semana de segunda a domingo (§3.5): respostas e acertos. */
export const homeRhythmDaySchema = z
  .object({
    date: z.iso.date(),
    answered: z.int().nonnegative(),
    correct: z.int().nonnegative(),
  })
  .refine((day) => day.correct <= day.answered, {
    message: 'Mais acertos que respostas.',
    path: ['correct'],
  })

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
  /** O curso ativo, ou nulo sem curso (§2.6). */
  courseId: z.uuid().nullable(),
  /** O dia de hoje em Brasília, no relógio real (§9.1). */
  today: z.iso.date(),
  /** §3.1: global. */
  dailyGoal: z.object({
    target: z.int().positive(),
    answeredToday: z.int().nonnegative(),
  }),
  /**
   * §3.4 e §3.5: global. Os acertos de hoje e a semana corrente, de segunda a
   * domingo, com os dias que ainda não chegaram zerados.
   */
  rhythm: z.object({
    correctToday: z.int().nonnegative(),
    week: z.array(homeRhythmDaySchema).length(WEEK_DAYS),
  }),
  /** §3.2 e §3.6: global, em texto. */
  streak: z.object({
    days: z.int().nonnegative(),
    studiedToday: z.boolean(),
  }),
  /** §2.3: nulo sem curso. */
  course: homeCourseSchema.nullable(),
  /**
   * §4.1 e §4.2: do curso, ou de todos os cursos sem curso; nulo sem
   * resposta. `hasLearn` diz se o assunto tem resumo ou mapa para "Estudar".
   */
  continueStudying: z
    .object({
      topicId: z.uuid(),
      topicName: z.string().min(1),
      disciplineName: z.string().min(1),
      answeredAt: z.iso.datetime(),
      hasLearn: z.boolean(),
    })
    .nullable(),
  /**
   * §5: do curso, nulo sem curso; `dueToday` é o que falta do lote do dia
   * (§5.1), dividido em vencidos para revisar e novos (regras de Flashcards,
   * §4.6).
   */
  flashcards: z
    .object({
      dueToday: z.int().nonnegative(),
      reviewToday: z.int().nonnegative(),
      newToday: z.int().nonnegative(),
      reviewedToday: z.int().nonnegative(),
      /** §5.3: os cards que voltam em minutos e ainda não venceram, e quando o próximo vence. */
      returningCount: z.int().nonnegative(),
      nextReturnAt: z.iso.datetime().nullable(),
      deckSize: z.int().nonnegative(),
    })
    .nullable(),
  /** §6: global. */
  errorNotebook: z.object({
    lastWeekStart: z.iso.date(),
    lastWeekEnd: z.iso.date(),
    lastWeekQuestions: z.int().nonnegative(),
    currentWeekQuestions: z.int().nonnegative(),
  }),
  /** §7: do curso, a parcial da semana; nulo sem curso. */
  ranking: z
    .object({
      position: z.int().positive(),
      total: z.int().positive(),
      correct: z.int().nonnegative(),
      answered: z.int().nonnegative(),
      /** Acertos que faltam para subir; nulo para quem está em primeiro. */
      gapToNext: z.int().positive().nullable(),
    })
    .nullable(),
  /** §8: do curso; nulo sem curso. */
  nextMockExam: homeNextMockExamSchema.nullable(),
})
