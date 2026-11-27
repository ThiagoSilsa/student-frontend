import { z } from 'zod'

export const teamMemberSchema = z.object({
  name: z.string(),
  url: z.url(),
})

export const teamSchema = z.array(teamMemberSchema)

export type TeamMember = z.infer<typeof teamMemberSchema>
export type Team = z.infer<typeof teamSchema>
