import { z } from 'zod'

// Schemas
import { answerOriginSchema } from '#/shared/schemas/student-activity.schema'
import { questionsShortcutScopeSchema } from '#/shared/schemas/questions-shortcut.schema'

// Constants
import { SUBJECT_PERIODS } from '../constants/performance.constants'

/*
  O Desempenho (regras de Desempenho; ADR 0002, adendo do Desempenho): o
  contrato de `GET /me/performance`, de números globais e, com curso, com as
  disciplinas do edital (§4.18), e o de
  `GET /me/performance/subjects`, a aba por disciplina e assunto num período,
  com a posição na turma do curso (adendo do percentil).
*/

/** Os números de uma linha: disciplina ou assunto (§4.2). */
const rateLineShape = {
  /** Respostas, contando as repetidas. */
  answered: z.int().nonnegative(),
  correct: z.int().nonnegative(),
  /** Questões diferentes respondidas. */
  questions: z.int().nonnegative(),
  /** Questões cuja última resposta foi errada. */
  pendingErrors: z.int().nonnegative(),
}

/** O que cada linha da aba traz além dos números (§4.9 e §4.10). */
const subjectExtrasShape = {
  /** "Melhor que N% da turma"; nulo sem comparação (§4.9). */
  percentile: z.int().min(0).max(100).nullable(),
  /** Quantos colegas entraram na conta (os de 10 respostas ou mais na linha). */
  classmates: z.int().nonnegative(),
  /**
   * Onde "Resolver questões" abre Questões (§4.21, D70): `course` nas linhas
   * do edital; `all` ("Todas as questões") nas de "Fora do edital"; `null`
   * sem curso.
   */
  questionsScope: questionsShortcutScopeSchema,
  /**
   * Quantas questões têm a disciplina ou o assunto, no recorte de
   * `questionsScope` (o curso; o catálogo inteiro com `all` ou sem curso;
   * §4.10, §4.15 e §4.21).
   */
  questionCount: z.int().nonnegative(),
  /** Se o curso tem resumo ou mapa do assunto, ou de algum assunto da disciplina (§4.10). */
  hasLearn: z.boolean(),
}

/** Um assunto, com os números dele. */
export const performanceTopicSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  ...rateLineShape,
  ...subjectExtrasShape,
})

/** Uma disciplina, com os números dela e os assuntos respondidos (§4.1). */
export const performanceDisciplineSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  ...rateLineShape,
  ...subjectExtrasShape,
  topics: z.array(performanceTopicSchema),
})

/**
 * O grupo "Fora do edital" (§4.18): o que o aluno respondeu e o edital do
 * curso ativo não cobre, com os números do grupo (cada questão uma vez) e as
 * disciplinas do sistema dessas respostas.
 */
export const performanceOutOfSyllabusSchema = z.object({
  ...rateLineShape,
  disciplines: z.array(performanceDisciplineSchema),
})

/**
 * `GET /me/performance/subjects`: a aba por disciplina e assunto no período
 * (§4.6 a §4.10). Com curso, as disciplinas são as do edital (§4.18).
 */
export const performanceSubjectsSchema = z.object({
  /** O curso da turma (§4.9), ou `null` sem curso (§4.15). */
  courseId: z.uuid().nullable(),
  /** Quantos colegas o curso tem, além do aluno. */
  classSize: z.int().nonnegative(),
  period: z.enum(SUBJECT_PERIODS),
  /** O período resolvido, em dias de Brasília; os dois entram (§4.6). */
  from: z.iso.date(),
  to: z.iso.date(),
  /** A rosca: cada resposta do período uma vez (§4.7). */
  totals: z.object({ answered: z.int().nonnegative(), correct: z.int().nonnegative() }),
  disciplines: z.array(performanceDisciplineSchema),
  /** Nulo sem curso ou sem resposta fora do edital no período (§4.18). */
  outOfSyllabus: performanceOutOfSyllabusSchema.nullable().default(null),
})

/** Um dia ou uma semana da evolução (§5): `start` é o dia, ou a segunda da semana. */
export const performancePeriodSchema = z.object({
  start: z.iso.date(),
  answered: z.int().nonnegative(),
  correct: z.int().nonnegative(),
})

/** Uma tentativa numa questão, para "Ver suas respostas" (§6.3). */
export const performanceAttemptSchema = z.object({
  answeredAt: z.iso.datetime(),
  choiceIndex: z.int().nonnegative(),
  correct: z.boolean(),
  origin: answerOriginSchema,
})

/** Uma das questões que o aluno mais erra (§6). */
export const mostMissedQuestionSchema = z.object({
  questionId: z.uuid(),
  code: z.int().positive(),
  disciplineName: z.string().min(1),
  topicName: z.string().min(1),
  statementPreview: z.string(),
  wrong: z.int().positive(),
  attempts: z.int().positive(),
  lastCorrect: z.boolean(),
  /** Da mais recente à mais antiga. */
  history: z.array(performanceAttemptSchema),
})

/** Uma tentativa de simulado entregue (§7). */
export const mockExamHistoryItemSchema = z.object({
  attemptId: z.uuid(),
  mockExamId: z.uuid(),
  name: z.string().min(1),
  /** O nome curto do curso do simulado; nulo se o curso saiu do catálogo. */
  courseShortName: z.string().min(1).nullable(),
  finishedAt: z.iso.datetime(),
  correctCount: z.int().nonnegative(),
  questionCount: z.int().nonnegative(),
  timedOut: z.boolean(),
})

/** Um quiz respondido (§8). */
export const quizHistoryItemSchema = z.object({
  quizId: z.uuid(),
  name: z.string().min(1),
  disciplineName: z.string().min(1),
  itemCount: z.int().nonnegative(),
  seen: z.int().nonnegative(),
  mastered: z.int().nonnegative(),
  answers: z.int().nonnegative(),
  correct: z.int().nonnegative(),
  lastAnsweredAt: z.iso.datetime(),
})

/** O Desempenho inteiro. */
export const performanceSchema = z.object({
  /** Hoje em Brasília, no relógio real (§2.3). */
  today: z.iso.date(),
  /** Os números gerais (§3). */
  summary: z.object({
    answered: z.int().nonnegative(),
    correct: z.int().nonnegative(),
    questions: z.int().nonnegative(),
    mockExams: z.int().nonnegative(),
    flashcardReviews: z.int().nonnegative(),
    summariesReviewed: z.int().nonnegative(),
  }),
  /** Do período mais antigo ao mais recente, com zeros (§5.1). */
  evolution: z.object({
    days: z.array(performancePeriodSchema),
    weeks: z.array(performancePeriodSchema),
  }),
  mostMissed: z.array(mostMissedQuestionSchema),
  mockExams: z.array(mockExamHistoryItemSchema),
  quizzes: z.array(quizHistoryItemSchema),
  /**
   * Se o histórico de quizzes vazio leva aos quizzes (§4.20, D68): o curso
   * pedido tem quiz; sem curso, falso. A tela só mostra o que vem.
   */
  hasQuizzes: z.boolean(),
})
