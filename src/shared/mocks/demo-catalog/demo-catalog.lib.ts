import { z } from 'zod'

import {
  courseSchema,
  disciplineSchema,
  flashcardSchema,
  mindMapSchema,
  questionSchema,
  quizSchema,
  summarySchema,
  topicSchema,
} from '#/shared/schemas/study-catalog.schema'
import type { Course, MockExam, StudyCatalog } from '#/shared/types/study-catalog.types'
import type { CourseContentCounts } from '#/shared/types/student-profile.types'

import { mainTopicId } from '#/shared/lib/question-topics.lib'

import { demoUuid } from '../demo-random.lib'

/*
  Catálogo de conteúdo da demonstração (ADR 0002, decisão 5).

  A amostra mora em `../seed/*.json`, gravada pelo gerador
  `scripts/mock-seed/build-mock-seed.mjs`. Cada arquivo é um chunk próprio,
  carregado só quando uma sessão demo faz a primeira requisição (prontidão do
  mecanismo, `whenMockReady`); quem só abre o login não baixa nada. Ao chegar,
  cada arquivo passa pelo schema do contrato: o tipo vem do schema, sem cast.
*/

/** Um carregador por arquivo da amostra, sem importar nenhum na carga do módulo. */
const SEED_FILES = import.meta.glob<unknown>('../seed/*.json', { import: 'default' })

/** Arquivo da amostra → parte do catálogo, com o schema que a valida. */
const SEED_PARTS = {
  disciplines: { file: 'disciplines', schema: z.array(disciplineSchema) },
  topics: { file: 'topics', schema: z.array(topicSchema) },
  courses: { file: 'courses', schema: z.array(courseSchema) },
  questions: { file: 'questions', schema: z.array(questionSchema) },
  summaries: { file: 'summaries', schema: z.array(summarySchema) },
  mindMaps: { file: 'mind-maps', schema: z.array(mindMapSchema) },
  quizzes: { file: 'quizzes', schema: z.array(quizSchema) },
  flashcards: { file: 'flashcards', schema: z.array(flashcardSchema) },
} as const

/** Partes do catálogo, cruas, antes da validação. */
export type RawStudyCatalog = Record<keyof StudyCatalog, unknown>

let catalog: StudyCatalog | null = null
let loading: Promise<StudyCatalog> | null = null

/**
 * Valida as partes cruas da amostra e monta o catálogo.
 *
 * @param raw - O conteúdo de cada arquivo, como chegou.
 * @returns O catálogo tipado.
 * @throws ZodError quando um arquivo foge do contrato.
 */
export function parseStudyCatalog(raw: RawStudyCatalog): StudyCatalog {
  return {
    disciplines: SEED_PARTS.disciplines.schema.parse(raw.disciplines),
    topics: SEED_PARTS.topics.schema.parse(raw.topics),
    courses: SEED_PARTS.courses.schema.parse(raw.courses),
    questions: SEED_PARTS.questions.schema.parse(raw.questions),
    summaries: SEED_PARTS.summaries.schema.parse(raw.summaries),
    mindMaps: SEED_PARTS.mindMaps.schema.parse(raw.mindMaps),
    quizzes: SEED_PARTS.quizzes.schema.parse(raw.quizzes),
    flashcards: SEED_PARTS.flashcards.schema.parse(raw.flashcards),
  }
}

/**
 * Lê os arquivos crus da amostra, sem validar.
 *
 * @returns O conteúdo de cada arquivo.
 */
export async function readRawSeed(): Promise<RawStudyCatalog> {
  const entries = await Promise.all(
    (Object.keys(SEED_PARTS) as (keyof StudyCatalog)[]).map(async (part) => {
      const load = SEED_FILES[`../seed/${SEED_PARTS[part].file}.json`]
      if (!load) throw new Error(`Arquivo da amostra ausente: ${SEED_PARTS[part].file}.json`)
      return [part, await load()] as const
    }),
  )
  return Object.fromEntries(entries) as RawStudyCatalog
}

/**
 * Carrega a amostra uma vez por carregamento da página.
 *
 * @returns O catálogo validado.
 */
export function loadDemoCatalog(): Promise<StudyCatalog> {
  if (catalog) return Promise.resolve(catalog)
  loading ??= readRawSeed()
    .then(parseStudyCatalog)
    .then((loaded) => {
      catalog = loaded
      return loaded
    })
    .catch((error: unknown) => {
      loading = null
      throw error
    })
  return loading
}

/**
 * O catálogo já carregado, para as rotas de mock, que respondem de forma
 * síncrona depois da prontidão.
 *
 * @returns O catálogo.
 * @throws Error quando a amostra ainda não carregou.
 */
export function getDemoCatalog(): StudyCatalog {
  if (!catalog) throw new Error('A amostra da demonstração ainda não carregou (whenMockReady).')
  return catalog
}

/**
 * Troca o catálogo em memória. Só para testes.
 *
 * @param next - Catálogo a usar, ou `null` para esquecer o carregado.
 */
export function setDemoCatalog(next: StudyCatalog | null): void {
  catalog = next
  loading = null
}

/**
 * O item aparece no curso? (regras de cursos e recorte, §3.2)
 *
 * @param item - Item de conteúdo, com a lista de cursos.
 * @param courseId - Curso.
 * @returns `true` quando o curso está na lista do item.
 */
export function isInCourse(item: { courseIds: readonly string[] }, courseId: string): boolean {
  return item.courseIds.includes(courseId)
}

/**
 * O item aparece no recorte? Com curso, é o `isInCourse`; sem curso, o
 * recorte é o catálogo inteiro: todo item que lista ao menos um curso
 * (regras de cursos e recorte, §3.4; ADR 0002, adendo do aluno sem curso).
 *
 * @param item - Item de conteúdo, com a lista de cursos.
 * @param courseId - Curso ativo, ou `null` sem curso.
 * @returns `true` quando o item está no recorte.
 */
export function isInScope(
  item: { courseIds: readonly string[] },
  courseId: string | null,
): boolean {
  return courseId === null ? item.courseIds.length > 0 : item.courseIds.includes(courseId)
}

/**
 * O item está num dos cursos do aluno? O aluno sem curso vale para o
 * catálogo inteiro (regras de cursos e recorte, §3.4): o resumo do gabarito,
 * marcar um resumo, revisar um card e responder um quiz.
 *
 * @param item - Item de conteúdo, com a lista de cursos.
 * @param studentCourseIds - Os cursos do aluno, talvez nenhum.
 * @returns `true` quando o item está num dos cursos, ou em algum, sem curso.
 */
export function isInStudentCourses(
  item: { courseIds: readonly string[] },
  studentCourseIds: readonly string[],
): boolean {
  return studentCourseIds.length === 0
    ? item.courseIds.length > 0
    : item.courseIds.some((courseId) => studentCourseIds.includes(courseId))
}

/**
 * O tamanho do conteúdo de um curso: quantos itens de cada tipo estão no
 * recorte dele (regras de cursos e recorte, §5.5 e §5.8).
 *
 * @param data - Catálogo.
 * @param mockExams - Simulados da demonstração.
 * @param courseId - Curso.
 * @returns As contagens.
 */
export function countCourseContent(
  data: StudyCatalog,
  mockExams: readonly MockExam[],
  courseId: string,
): CourseContentCounts {
  const count = (items: readonly { courseIds: readonly string[] }[]) =>
    items.filter((item) => isInCourse(item, courseId)).length
  return {
    questions: count(data.questions),
    summaries: count(data.summaries),
    mindMaps: count(data.mindMaps),
    quizzes: count(data.quizzes),
    flashcards: count(data.flashcards),
    mockExams: mockExams.filter((exam) => exam.courseId === courseId).length,
  }
}

/** Simulados por curso na demonstração. */
const MOCK_EXAMS_PER_COURSE = 2

/**
 * Simulados da demonstração: dois por curso, com as questões de cada seção do
 * edital em proporção ao que a prova cobra, sem repetir questão entre os dois.
 *
 * A amostra tem menos questões que uma prova inteira, então cada seção leva no
 * máximo o que a amostra tem dividido pelos simulados; a duração é a da prova,
 * proporcional ao número de questões.
 *
 * @param data - Catálogo.
 * @returns Os simulados, curso a curso, na ordem dos cursos.
 */
export function buildDemoMockExams(data: StudyCatalog): MockExam[] {
  return data.courses.flatMap((course) => buildCourseMockExams(data, course))
}

function buildCourseMockExams(data: StudyCatalog, course: Course): MockExam[] {
  const questionIdsBySection = course.syllabus.map((section) => {
    const topicIds = new Set(section.topics.map((topic) => topic.topicId))
    const pool = data.questions
      // A questão em vários assuntos entra na seção do principal (cursos e recorte, §4.4).
      .filter((question) => topicIds.has(mainTopicId(question)) && isInCourse(question, course.id))
      .sort((a, b) => a.code - b.code)
    const perExam = Math.min(section.examQuestions, Math.floor(pool.length / MOCK_EXAMS_PER_COURSE))
    return { pool, perExam }
  })

  return Array.from({ length: MOCK_EXAMS_PER_COURSE }, (_, examIndex) => {
    const questionIds = questionIdsBySection.flatMap(({ pool, perExam }) =>
      pool.slice(examIndex * perExam, (examIndex + 1) * perExam).map((question) => question.id),
    )
    return {
      id: demoUuid(`simulado:${course.id}:${examIndex + 1}`),
      courseId: course.id,
      name: `Simulado ${examIndex + 1}`,
      questionIds,
      durationMinutes: Math.max(
        10,
        Math.round((course.durationMinutes * questionIds.length) / course.totalQuestions),
      ),
    }
  }).filter((exam) => exam.questionIds.length > 0)
}
