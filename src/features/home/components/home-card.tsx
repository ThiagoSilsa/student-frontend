// React
import type { ElementType, ReactNode } from 'react'

// Components
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '#/shared/components/ui/card'

// Lib
import { cn } from '#/shared/lib/utils'

interface HomeCardProps {
  icon: ElementType
  title: string
  /** O link para a página do card (regras do Início, §1). */
  action: ReactNode
  children: ReactNode
  className?: string
}

/**
 * A moldura de um card do Início: ícone, título, conteúdo e o link para a
 * página do assunto no pé.
 */
export function HomeCard({ icon: Icon, title, action, children, className }: HomeCardProps) {
  return (
    <Card className={cn('gap-4 py-5', className)}>
      <CardHeader className="flex items-center gap-2 px-5">
        <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <CardTitle className="text-sm font-medium">
          <h2>{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2 px-5">{children}</CardContent>
      <CardFooter className="px-5">{action}</CardFooter>
    </Card>
  )
}

/** O número em destaque de um card, com o complemento ao lado. */
export function HomeCardNumber({ value, suffix }: { value: ReactNode; suffix?: ReactNode }) {
  return (
    <p className="text-3xl font-semibold tracking-tight tabular-nums">
      {value}
      {suffix ? (
        <span className="text-muted-foreground ml-1.5 text-sm font-normal tracking-normal">
          {suffix}
        </span>
      ) : null}
    </p>
  )
}

/** A linha de apoio de um card. */
export function HomeCardNote({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground text-sm">{children}</p>
}
