import { z } from 'zod'

export const techDocSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  content: z.string(),
})

export const techDocsSchema = z.array(techDocSchema)

export type TechDoc = z.infer<typeof techDocSchema>
export type TechDocs = z.infer<typeof techDocsSchema>

export type TechDocCardProps = {
  doc: TechDoc
}
