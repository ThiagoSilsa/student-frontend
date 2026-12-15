import { z } from 'zod'

/*
  Atividade do aluno: o que ele respondeu, os simulados que entregou, os
  quizzes e os resumos revisados. É global e nunca guarda o curso como dono
  (ADR 0002, decisão 1; regras de cursos e recorte, §3.1). O simulado leva o
  curso porque o simulado em si é de um curso.

  O histórico fabricado da demonstração e o que a sessão grava usam os mesmos
  formatos, e são o contrato do `student-backend` para a atividade.
*/

/** De onde veio a resposta a uma questão. */
export const answerOriginSchema = z.enum(['questions', 'notebook', 'mock_exam'])

/**
 * Uma resposta a uma questão. A dada num caderno leva o caderno
 * (`notebookId`), de onde sai o progresso dele (ADR 0004, decisão 2); fora de
 * caderno, é nulo. O padrão mantém válido o que foi guardado antes da F5.
 */
export const questionAnswerSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  choiceIndex: z.int().nonnegative(),
  correct: z.boolean(),
  answeredAt: z.iso.datetime(),
  origin: answerOriginSchema,
  notebookId: z.uuid().nullable().default(null),
})

/**
 * Um simulado entregue. Questão em branco fica com `choiceIndex` nulo.
 * `timedOut` diz que a entrega foi a do fim do tempo (regras de Simulados,
 * §4.5); o padrão mantém válido o que foi guardado antes da F5.
 */
export const mockExamAttemptSchema = z.object({
  id: z.uuid(),
  mockExamId: z.uuid(),
  courseId: z.uuid(),
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime(),
  answers: z.array(
    z.object({ questionId: z.uuid(), choiceIndex: z.int().nonnegative().nullable() }),
  ),
  correctCount: z.int().nonnegative(),
  timedOut: z.boolean().default(false),
})

/**
 * Um simulado em andamento (ADR 0004, decisão 5): o prazo e a marcação de cada
 * questão, ainda sem correção. Nada daqui entra no histórico antes da entrega
 * (regras de Simulados, §4.2 e §5).
 */
export const mockExamDraftSchema = z.object({
  id: z.uuid(),
  mockExamId: z.uuid(),
  courseId: z.uuid(),
  startedAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
  choices: z.array(
    z.object({ questionId: z.uuid(), choiceIndex: z.int().nonnegative().nullable() }),
  ),
})

/** Uma resposta a um item de quiz: a lista (classificar) ou a opção (escolha). */
export const quizAnswerSchema = z.object({
  id: z.uuid(),
  quizId: z.uuid(),
  itemId: z.uuid(),
  answer: z.string().min(1),
  correct: z.boolean(),
  answeredAt: z.iso.datetime(),
})

/**
 * Marcar ou desmarcar um resumo como revisado: vale o último registro de cada
 * resumo (regras de Aprendizado, §5; ADR 0005, decisão 3). O padrão mantém
 * válido o que foi guardado antes da F6, quando só se marcava.
 */
export const summaryReviewSchema = z.object({
  summaryId: z.uuid(),
  reviewedAt: z.iso.datetime(),
  reviewed: z.boolean().default(true),
})

/**
 * Os quatro botões da revisão de flashcard (regras de Flashcards, §5.6; ADR
 * 0005, adendo de 2026-12-15): Errei, Difícil, Bom e Fácil.
 */
export const flashcardGradeSchema = z.enum(['again', 'hard', 'good', 'easy'])

/**
 * Uma resposta a um flashcard. É do card, e não do baralho (regras de
 * Flashcards, §3.1; ADR 0005, decisão 1). `grade` é o botão; as revisões
 * gravadas antes dos quatro botões não o têm (padrão `null`) e valem pelo
 * `knew` (§3.8). `knew` continua em todas: é `grade !== 'again'`.
 */
export const flashcardReviewSchema = z.object({
  id: z.uuid(),
  flashcardId: z.uuid(),
  knew: z.boolean(),
  grade: flashcardGradeSchema.nullable().default(null),
  /**
   * Se a revisão segue a regra dos passos em minutos (regras de Flashcards,
   * §3.9; D43): Errei volta em 15 minutos e Difícil em aprendizado em 25. A
   * revisão gravada antes não tem o campo (padrão `false`). Desde a D50
   * (§3.12), todas as revisões valem pela regra dos minutos, e o campo só
   * registra a regra em vigor quando a revisão foi feita.
   */
  learningSteps: z.boolean().default(false),
  reviewedAt: z.iso.datetime(),
})

/**
 * Toda a atividade de um aluno. As revisões de flashcard entraram na F6, com
 * padrão vazio, sem trocar a versão do store da demonstração.
 */
export const studentActivitySchema = z.object({
  questionAnswers: z.array(questionAnswerSchema),
  mockExamAttempts: z.array(mockExamAttemptSchema),
  quizAnswers: z.array(quizAnswerSchema),
  summaryReviews: z.array(summaryReviewSchema),
  flashcardReviews: z.array(flashcardReviewSchema).default(() => []),
})
