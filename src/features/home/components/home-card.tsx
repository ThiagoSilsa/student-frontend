// React
import type { ElementType, ReactNode } from 'react'

// Components
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '#/shared/components/ui/card'

// Lib
import { cn } from '#/shared/lib/utils'

interface HomeCardProps {
  icon: ElementType
  title: string
  /** O link para a página do card (regras do Início, §1); sem ele, o card não tem pé. */
  action?: ReactNode
  /** O que fica à direita do título (a situação do edital, §2.4). */
  aside?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * A moldura de um card do Início: ícone, título, conteúdo e o link para a
 * página do assunto no pé.
 */
export function HomeCard({ icon: Icon, title, action, aside, children, className }: HomeCardProps) {
  return (
    <Card className={cn('gap-4 py-5', className)}>
      <CardHeader className="flex flex-wrap items-center gap-2 px-5">
        <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <CardTitle className="text-sm font-medium">
          <h2>{title}</h2>
        </CardTitle>
        {aside ? <div className="ml-auto">{aside}</div> : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2 px-5">{children}</CardContent>
      {action ? <CardFooter className="flex flex-wrap gap-2 px-5">{action}</CardFooter> : null}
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
