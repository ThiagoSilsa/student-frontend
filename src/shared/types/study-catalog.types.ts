import type { z } from 'zod'

import type {
  choiceQuizItemSchema,
  choiceQuizSchema,
  classifyQuizItemSchema,
  classifyQuizSchema,
  courseSchema,
  difficultySchema,
  disciplineSchema,
  flashcardSchema,
  mindMapNodeSchema,
  mindMapSchema,
  mockExamSchema,
  questionOriginSchema,
  questionSchema,
  quizSchema,
  studyPointSchema,
  summarySchema,
  syllabusSectionSchema,
  topicSchema,
} from '../schemas/study-catalog.schema'

/*
  Tipos do catálogo de estudo, derivados dos schemas (ADR 0002). O schema é a
  fonte: um campo novo entra lá, e o tipo acompanha.
*/

export type Difficulty = z.infer<typeof difficultySchema>
export type QuestionOrigin = z.infer<typeof questionOriginSchema>
export type Discipline = z.infer<typeof disciplineSchema>
export type Topic = z.infer<typeof topicSchema>
export type SyllabusSection = z.infer<typeof syllabusSectionSchema>
export type Course = z.infer<typeof courseSchema>
export type Question = z.infer<typeof questionSchema>
export type StudyPoint = z.infer<typeof studyPointSchema>
export type Summary = z.infer<typeof summarySchema>
export type MindMapNode = z.infer<typeof mindMapNodeSchema>
export type MindMap = z.infer<typeof mindMapSchema>
export type ClassifyQuizItem = z.infer<typeof classifyQuizItemSchema>
export type ChoiceQuizItem = z.infer<typeof choiceQuizItemSchema>
export type ClassifyQuiz = z.infer<typeof classifyQuizSchema>
export type ChoiceQuiz = z.infer<typeof choiceQuizSchema>
export type Quiz = z.infer<typeof quizSchema>
export type Flashcard = z.infer<typeof flashcardSchema>
export type MockExam = z.infer<typeof mockExamSchema>

/** O catálogo inteiro, como a demonstração carrega. */
export interface StudyCatalog {
  disciplines: Discipline[]
  topics: Topic[]
  courses: Course[]
  questions: Question[]
  summaries: Summary[]
  mindMaps: MindMap[]
  quizzes: Quiz[]
  flashcards: Flashcard[]
}
