import type { z } from 'zod'

import type {
  createNotebookPayloadSchema,
  notebookDetailSchema,
  notebookKindSchema,
  notebookListSchema,
  notebookProgressSchema,
  notebookRecordSchema,
  notebookResetSchema,
  notebookSourceSchema,
  notebookViewSchema,
  questionNotebooksSchema,
} from '../schemas/notebook.schema'

/* Tipos dos cadernos, derivados dos schemas (ADR 0004). */

export type NotebookKind = z.infer<typeof notebookKindSchema>
export type NotebookSource = z.infer<typeof notebookSourceSchema>
export type NotebookRecord = z.infer<typeof notebookRecordSchema>
export type NotebookReset = z.infer<typeof notebookResetSchema>
export type NotebookProgress = z.infer<typeof notebookProgressSchema>
export type NotebookView = z.infer<typeof notebookViewSchema>
export type NotebookDetail = z.infer<typeof notebookDetailSchema>
export type NotebookList = z.infer<typeof notebookListSchema>
export type CreateNotebookPayload = z.input<typeof createNotebookPayloadSchema>
export type QuestionNotebooks = z.infer<typeof questionNotebooksSchema>
