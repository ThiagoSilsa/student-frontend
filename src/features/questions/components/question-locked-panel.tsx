// Icons
import { Lock } from 'lucide-react'

/** A aba fechada até o aluno responder (regras de Questões, §5.3). */
export function QuestionLockedPanel({ message }: { message: string }) {
  return (
    <p className="text-muted-foreground flex items-center gap-2 py-6 text-sm">
      <Lock aria-hidden="true" className="size-4 shrink-0" />
      {message}
    </p>
  )
}
