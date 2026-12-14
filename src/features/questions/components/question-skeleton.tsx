// Components
import { Skeleton } from '#/shared/components/ui/skeleton'

/** Quantas alternativas o contorno mostra. */
const ALTERNATIVE_ROWS = 5

/** O contorno da questão enquanto ela carrega (regras de Questões, §11). */
export function QuestionSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-20 w-full" />
      {Array.from({ length: ALTERNATIVE_ROWS }, (_, index) => (
        <Skeleton key={index} className="h-11 w-full rounded-lg" />
      ))}
    </div>
  )
}
