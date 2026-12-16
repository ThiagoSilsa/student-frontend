import { z } from 'zod'

/**
 * O endereço da lista de quizzes (regras de Quiz, §2.4): a disciplina
 * escolhida, ou nada para "Todos". Um valor errado só some.
 */
export const quizListSearchSchema = z.object({
  disciplineId: z.uuid().optional().catch(undefined),
})

export type QuizListSearchParams = z.infer<typeof quizListSearchSchema>
