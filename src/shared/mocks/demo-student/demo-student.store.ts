import { z } from 'zod'

import { studentCommunitySchema } from '#/shared/schemas/community.schema'
import { notebookRecordSchema, notebookResetSchema } from '#/shared/schemas/notebook.schema'
import {
  mockExamDraftSchema,
  studentActivitySchema,
} from '#/shared/schemas/student-activity.schema'
import { studentPreferencesSchema } from '#/shared/schemas/student-preferences.schema'
import { DEFAULT_STUDENT_PREFERENCES } from '#/shared/constants/student-preferences.constant'

/*
  O que o aluno demo faz na sessão: cursos escolhidos, curso ativo e a
  atividade nova (respostas, simulados, quizzes, revisões). Fica no navegador
  e sobrevive ao recarregar (regras de cursos e recorte, §7.4; ADR 0002,
  decisão 6), ao contrário do mock do CRM, que zera.

  O histórico fabricado não mora aqui: ele é refeito a cada carregamento a
  partir do relógio da demonstração. O store guarda só o que a sessão escreveu
  por cima dele.

  A parte coletiva (comentários, curtidas e denúncias, regras de Questões,
  §6 e §9) entrou depois, com padrão vazio: um estado guardado antes dela
  continua válido, sem subir a versão (ADR 0002, adendo de Questões).

  Os cadernos do aluno, os reinícios de caderno e os simulados em andamento
  (regras de Cadernos e de Simulados; ADR 0004) entraram na F5, também com
  padrão vazio.

  O perfil, as preferências de estudo e a assinatura (regras de conta e
  privacidade; ADR 0006, decisão 6) entraram na F7, com padrão: o nome nulo
  vale o da conta, as preferências começam em 20 e a assinatura, ativa.

  A versão do formato vai junto. Uma versão diferente, ou um conteúdo que não
  passa no schema, é descartada, e a demonstração volta ao estado inicial.
  Tudo é tolerante: sem `window` (servidor), em aba anônima ou com a cota
  cheia, o estado vive só em memória até a página fechar.
*/

/** Chave no `localStorage`. */
export const DEMO_STUDENT_STORAGE_KEY = 'student.demo-student'

/** Versão do formato guardado. Mudou o formato, sobe a versão. */
export const DEMO_STUDENT_STATE_VERSION = 1

/** O estado guardado do aluno demo. */
export const demoStudentStateSchema = z.object({
  version: z.literal(DEMO_STUDENT_STATE_VERSION),
  courseIds: z.array(z.uuid()),
  activeCourseId: z.uuid().nullable(),
  activity: studentActivitySchema,
  community: studentCommunitySchema.default(() => emptyDemoCommunity()),
  notebooks: z.array(notebookRecordSchema).default(() => []),
  notebookResets: z.array(notebookResetSchema).default(() => []),
  mockExamDrafts: z.array(mockExamDraftSchema).default(() => []),
  profile: z.object({ name: z.string().trim().min(1).nullable() }).default(() => ({ name: null })),
  preferences: studentPreferencesSchema.default(() => ({ ...DEFAULT_STUDENT_PREFERENCES })),
  /*
    O cancelamento da assinatura simulada e o dia em que ela começou, guardado
    ao cancelar: o início ativo acompanha o mundo, que é montado a cada carga,
    e a cancelada precisa de um início fixo para o período pago não andar.
  */
  subscription: z
    .object({
      canceledAt: z.iso.datetime().nullable(),
      startedOn: z.iso.date().nullable().default(null),
    })
    .default(() => ({ canceledAt: null, startedOn: null })),
})

export type DemoStudentState = z.infer<typeof demoStudentStateSchema>

/**
 * A parte coletiva vazia: nenhum comentário, curtida ou denúncia na sessão.
 *
 * @returns Uma cópia nova, que pode ser mudada sem afetar outra.
 */
export function emptyDemoCommunity(): z.infer<typeof studentCommunitySchema> {
  return { comments: [], commentLikes: [], commentReports: [], questionReports: [] }
}

/** A atividade vazia: nada escrito na sessão ainda. */
export const EMPTY_DEMO_ACTIVITY: DemoStudentState['activity'] = {
  questionAnswers: [],
  mockExamAttempts: [],
  quizAnswers: [],
  summaryReviews: [],
  flashcardReviews: [],
}

/** Cópia em memória: vale quando o navegador não guarda. */
let memory: DemoStudentState | null = null

function readStored(): DemoStudentState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(DEMO_STUDENT_STORAGE_KEY)
    if (raw === null) return null
    const parsed = demoStudentStateSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

/**
 * Lê o estado do aluno demo.
 *
 * @param initial - O estado inicial, usado quando nada válido foi guardado.
 * @returns O estado em vigor.
 */
export function readDemoStudentState(initial: () => DemoStudentState): DemoStudentState {
  memory ??= readStored() ?? initial()
  return memory
}

/**
 * Grava o estado do aluno demo.
 *
 * @param state - O estado novo.
 */
export function writeDemoStudentState(state: DemoStudentState): void {
  memory = state
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DEMO_STUDENT_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Sem armazenamento (aba anônima, cota): o estado vale até a página fechar.
  }
}

/**
 * Lê, muda e grava o estado numa operação.
 *
 * @param initial - O estado inicial, para quando nada foi guardado.
 * @param update - A mudança, que devolve o estado novo.
 * @returns O estado gravado.
 */
export function updateDemoStudentState(
  initial: () => DemoStudentState,
  update: (state: DemoStudentState) => DemoStudentState,
): DemoStudentState {
  const next = update(readDemoStudentState(initial))
  writeDemoStudentState(next)
  return next
}

/**
 * Restaura a demonstração: apaga o que a sessão escreveu (regras, §7.4).
 */
export function restoreDemoStudentState(): void {
  memory = null
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(DEMO_STUDENT_STORAGE_KEY)
  } catch {
    // Sem armazenamento: já basta esquecer a cópia em memória.
  }
}
