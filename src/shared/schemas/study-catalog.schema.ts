import { z } from 'zod'

/*
  Schemas do catálogo de estudo: o conteúdo global e os cursos que o recortam
  (ADR 0002, decisões 1 a 4; regras de cursos e recorte, §2 a §6).

  São o contrato do `student-backend` para o conteúdo: as rotas de mock
  devolvem estes formatos, e a amostra da demonstração é validada por eles ao
  carregar. Ficam em `shared` porque várias features os usam (Questões,
  Cadernos, Simulados, Aprendizado, Quiz, Desempenho, backoffice).
*/

/** Dificuldade da questão (regras de cursos e recorte, §6.3). */
export const difficultySchema = z.enum(['easy', 'medium', 'hard'])

/** Origem da questão: prova anterior ou inédita (§6.2). */
export const questionOriginSchema = z.enum(['past_exam', 'original'])

/** Disciplina da classificação global (§4.1). */
export const disciplineSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  shortName: z.string().min(1),
  order: z.int().positive(),
})

/**
 * Assunto ou subassunto (§4.1). O subassunto tem `parentId`; a disciplina é a
 * do assunto, repetida para a consulta não subir a árvore.
 */
export const topicSchema = z.object({
  id: z.uuid(),
  disciplineId: z.uuid(),
  parentId: z.uuid().nullable(),
  name: z.string().min(1),
  order: z.int().positive(),
})

/** Assunto cobrado por uma seção do edital, com o recorte de artigos (§3.3). */
export const syllabusTopicSchema = z.object({
  topicId: z.uuid(),
  articles: z.array(z.string().min(1)).nullable(),
})

/** Seção do edital (§2.2). */
export const syllabusSectionSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  shortName: z.string().min(1),
  group: z.string().min(1).nullable(),
  area: z.string().min(1).nullable(),
  examQuestions: z.int().positive(),
  weight: z.number().positive(),
  order: z.int().positive(),
  topics: z.array(syllabusTopicSchema),
})

/** Critério de corte, como o edital escreve (§2.3). */
export const cutoffSchema = z.object({
  minimumPercent: z.number().nullable(),
  minimumPoints: z.number().nullable(),
  minimumsByArea: z.record(z.string(), z.number()).nullable(),
  noticeItem: z.string().min(1),
  note: z.string().nullable(),
})

/** As vagas do edital: as imediatas e as do cadastro de reserva, quando houver (§2.4). */
export const courseVacanciesSchema = z.object({
  immediate: z.int().positive(),
  reserve: z.int().positive().nullable(),
})

/**
 * O cronograma do edital (§2.4): datas de Brasília, cada uma vazia enquanto o
 * edital não a traz. As inscrições têm o primeiro e o último dia, os dois
 * inclusive.
 */
export const courseScheduleSchema = z
  .object({
    authorizedOn: z.iso.date().nullable().default(null),
    noticePublishedOn: z.iso.date().nullable().default(null),
    registrationStart: z.iso.date().nullable().default(null),
    registrationEnd: z.iso.date().nullable().default(null),
  })
  .refine(
    (schedule) =>
      !schedule.registrationStart ||
      !schedule.registrationEnd ||
      schedule.registrationStart <= schedule.registrationEnd,
    { message: 'As inscrições terminam antes de começar.', path: ['registrationEnd'] },
  )

/** O cronograma vazio: o padrão do curso sem datas (curso livre, pré-edital). */
export const EMPTY_COURSE_SCHEDULE = {
  authorizedOn: null,
  noticePublishedOn: null,
  registrationStart: null,
  registrationEnd: null,
} as const

/**
 * Curso: um concurso ou um curso livre (§2.1). Os dados do concurso do §2.4
 * (órgão, vagas, salário, prova adiada e cronograma) têm padrão vazio: uma
 * amostra ou um estado sem eles continua válido (ADR 0002, adendo de
 * 2026-12-16).
 */
export const courseSchema = z.object({
  id: z.uuid(),
  kind: z.enum(['contest', 'free']),
  name: z.string().min(1),
  shortName: z.string().min(1),
  position: z.string().min(1).nullable(),
  board: z.string().min(1).nullable(),
  notice: z.string().min(1).nullable(),
  examDate: z.iso.date().nullable(),
  examPeriod: z.string().min(1).nullable(),
  /** A prova foi adiada sem nova data (§2.4); a data da prova fica vazia. */
  examPostponed: z.boolean().default(false),
  organization: z.string().min(1).nullable().default(null),
  vacancies: courseVacanciesSchema.nullable().default(null),
  /** O salário inicial do cargo, em centavos de real (§2.4). */
  salaryCents: z.int().positive().nullable().default(null),
  schedule: courseScheduleSchema.default(EMPTY_COURSE_SCHEDULE),
  alternatives: z.union([z.literal(4), z.literal(5)]),
  durationMinutes: z.int().positive(),
  totalQuestions: z.int().positive(),
  totalPoints: z.number().positive(),
  cutoff: cutoffSchema.nullable(),
  syllabus: z.array(syllabusSectionSchema).min(1),
})

/** Lista de cursos em que um item de conteúdo aparece (§3.2). */
const courseIdsSchema = z.array(z.uuid())

/** Uma lista de ids sem repetição. */
const uniqueIds = (ids: readonly string[]) => new Set(ids).size === ids.length

/**
 * Questão (§6). Os assuntos e os subassuntos vêm em listas, com o principal
 * primeiro (§4.4; decisão D35 do plano): o subassunto principal é o primeiro
 * cujo pai é o assunto principal. Que todo subassunto tenha o pai na lista é
 * conferido contra a classificação, no teste da amostra.
 */
export const questionSchema = z
  .object({
    id: z.uuid(),
    code: z.int().positive(),
    topicIds: z.array(z.uuid()).min(1).refine(uniqueIds, 'Assunto repetido na questão.'),
    subtopicIds: z.array(z.uuid()).refine(uniqueIds, 'Subassunto repetido na questão.'),
    origin: questionOriginSchema,
    board: z.string().min(1).nullable(),
    year: z.int().nullable(),
    organization: z.string().min(1).nullable(),
    position: z.string().min(1).nullable(),
    format: z.string().min(1),
    difficulty: difficultySchema,
    statement: z.string().min(1),
    alternatives: z.array(z.string().min(1)).min(4).max(5),
    correctIndex: z.int().nonnegative(),
    comment: z.string().min(1),
    article: z.string(),
    excerpts: z.array(z.string()),
    courseIds: courseIdsSchema,
    version: z.int().positive(),
  })
  .refine((question) => question.correctIndex < question.alternatives.length, {
    message: 'A alternativa correta precisa existir.',
    path: ['correctIndex'],
  })

/** Ponto de um resumo: o texto, o artigo e o trecho da lei. */
export const studyPointSchema = z.object({
  text: z.string().min(1),
  article: z.string().nullable(),
  excerpts: z.array(z.string()),
  example: z.string().optional(),
  doctrine: z.literal(true).optional(),
})

/** Seção do resumo: uma lista de pontos ou uma tabela, com exemplo opcional. */
export const summarySectionSchema = z.object({
  title: z.string().min(1),
  items: z.array(studyPointSchema).optional(),
  table: z
    .object({
      columns: z.array(z.string()),
      rows: z.array(
        z.object({
          cells: z.array(z.string()),
          article: z.string().nullable(),
          excerpts: z.array(z.string()),
        }),
      ),
    })
    .optional(),
  example: z.string().optional(),
})

/**
 * Resumo de um assunto (Aprendizado). `subtopicId` é o subassunto das
 * questões que ele resume, que o "Treinar este assunto" usa (regras de
 * Aprendizado, §4; ADR 0005, decisão 5); nulo quando nenhuma questão o tem.
 */
export const summarySchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  subtopicId: z.uuid().nullable(),
  order: z.int().positive(),
  title: z.string().min(1),
  articles: z.string(),
  idea: z.string().min(1),
  sections: z.array(summarySectionSchema),
  pitfalls: z.array(studyPointSchema),
  mnemonic: z.string().nullable(),
  courseIds: courseIdsSchema,
})

/** Nó de mapa mental, com os filhos. */
export const mindMapNodeSchema = z.object({
  text: z.string().min(1),
  subtopic: z.string().optional(),
  article: z.string().optional(),
  excerpts: z.array(z.string()).optional(),
  doctrine: z.literal(true).optional(),
  pitfall: z.literal(true).optional(),
  mnemonic: z.string().optional(),
  get children() {
    return z.array(mindMapNodeSchema).optional()
  },
})

/** Mapa mental de um assunto (Aprendizado). */
export const mindMapSchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  center: z.string().min(1),
  subtitle: z.string(),
  branches: z.array(mindMapNodeSchema).min(1),
  courseIds: courseIdsSchema,
})

/** Passo do roteiro de um quiz: a regra de leitura que ajuda a responder. */
export const quizGuideStepSchema = z.object({
  title: z.string().min(1),
  text: z.string().min(1),
})

const quizBaseShape = {
  id: z.uuid(),
  name: z.string().min(1),
  about: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  fixedOptionOrder: z.boolean(),
  disciplineId: z.uuid(),
  topicIds: z.array(z.uuid()).min(1),
  guide: z.array(quizGuideStepSchema),
  courseIds: courseIdsSchema,
}

/**
 * Item de quiz de classificar: o aluno diz em que lista o texto está. Os
 * gêmeos (`twinIds`) são os itens parecidos de outras listas, que a correção
 * mostra em "Compare com" (regras de Quiz, §5.2).
 */
export const classifyQuizItemSchema = z.object({
  id: z.uuid(),
  text: z.string().min(1),
  article: z.string().min(1),
  hint: z.string().min(1),
  answer: z.string().min(1),
  twinIds: z.array(z.uuid()),
})

/** Item de quiz de escolha: um caso, opções e o porquê das erradas. */
export const choiceQuizItemSchema = z.object({
  id: z.uuid(),
  group: z.string().min(1),
  context: z.string().min(1),
  prompt: z.string().nullable(),
  options: z.array(z.string().min(1)).min(2),
  answer: z.string().min(1),
  article: z.string().nullable(),
  excerpts: z.array(z.string()),
  doctrine: z.string().optional(),
  hint: z.string().optional(),
  wrongOptions: z.array(z.object({ option: z.string(), reason: z.string() })),
})

/** Quiz de classificar (como "princípio, diretriz ou objetivo?"). */
export const classifyQuizSchema = z.object({
  ...quizBaseShape,
  kind: z.literal('classify'),
  prompt: z.string().min(1),
  lists: z
    .array(z.object({ key: z.string().min(1), name: z.string().min(1), plural: z.string().min(1) }))
    .min(2),
  items: z.array(classifyQuizItemSchema).min(1),
})

/** Quiz de escolha (como "qual é o ato?"). */
export const choiceQuizSchema = z.object({
  ...quizBaseShape,
  kind: z.literal('choice'),
  items: z.array(choiceQuizItemSchema).min(1),
})

/** Quiz (um quiz pode estar em vários cursos). */
export const quizSchema = z.discriminatedUnion('kind', [classifyQuizSchema, choiceQuizSchema])

/** Flashcard: frente e verso, de um assunto, nos baralhos dos cursos que o listam. */
export const flashcardSchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  front: z.string().min(1),
  back: z.string().min(1),
  courseIds: courseIdsSchema,
})

/**
 * Simulado de um curso: as questões, na ordem da prova, e a duração. A F5
 * acrescenta as regras de nota; aqui basta o que o histórico demo precisa.
 */
export const mockExamSchema = z.object({
  id: z.uuid(),
  courseId: z.uuid(),
  name: z.string().min(1),
  questionIds: z.array(z.uuid()).min(1),
  durationMinutes: z.int().positive(),
})
