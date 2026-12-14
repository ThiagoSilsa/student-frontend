// React
import type { KeyboardEvent, ReactNode } from 'react'

// Shared components
import { Card, CardContent } from '#/shared/components/ui/card'

// Lib
import { cn } from '#/shared/lib/utils'

/** Tom do cartão, pelo estado que o número representa. */
export type MetricCardTone = 'destructive' | 'warning' | 'success' | 'info'

type MetricCardBaseProps = {
  icon: ReactNode
  label: string
  /** O número em destaque. Opcional porque `children` pode ocupar o lugar dele. */
  value?: string | number
  /** Linha de apoio: a fração que originou a taxa, a cobertura, o contexto. */
  sub?: string
  tone?: MetricCardTone
  /** Aplicado ao cartão, para o caso do indicador indisponível. */
  className?: string
  /** Substitui o número, quando não há número a mostrar. */
  children?: ReactNode
  /** Linha abaixo da de apoio: a comparação com o período anterior, o ritmo. */
  footer?: ReactNode
}

/**
 * O cartão inteiro é o alvo do clique, e não um link dentro dele.
 *
 * `actionLabel` anda junto de `onClick` no tipo porque o nome acessível de um
 * cartão clicável seria senão a leitura dos seus pedaços — "Urgência alta 12
 * aguardando ação" —, que diz o que o número é e não para onde ele leva.
 */
type MetricCardActionProps =
  { onClick: () => void; actionLabel: string } | { onClick?: never; actionLabel?: never }

export type MetricCardProps = MetricCardBaseProps & MetricCardActionProps

const TONE_CLASSES: Record<MetricCardTone, string> = {
  destructive: 'border-destructive/30 bg-destructive/5',
  warning: 'border-warning/30 bg-warning/5',
  success: 'border-success/30 bg-success/5',
  info: 'border-info/30 bg-info/5',
}

/*
  A sombra é o que muda no hover, e não o fundo: o fundo é o tom, e trocá-lo ao
  passar o mouse leria como o indicador tendo mudado de estado.
*/
const CLICKABLE_CLASSES =
  'cursor-pointer transition-shadow hover:shadow-md focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none'

/**
 * Cartão de um indicador numérico.
 *
 * Sem tom, o fundo é `bg-background` em vez do `bg-card` padrão do `Card`. Os
 * tons substituem `bg-card` (o merge de classes dedupe `bg-*`), então ficam
 * sobre o fundo da página; deixar o cartão sem tom no `--card` o tornava
 * visivelmente mais cinza que os vizinhos, nos dois temas.
 *
 * @param icon Ícone à direita do rótulo.
 * @param label Nome do indicador.
 * @param value Número em destaque.
 * @param sub Linha de apoio.
 * @param tone Estado que o número representa.
 * @param className Classes extras do cartão.
 * @param onClick Destino do cartão; torna o cartão inteiro clicável.
 * @param actionLabel Nome acessível do destino, obrigatório junto de `onClick`.
 * @param children Conteúdo no lugar do número.
 * @param footer Linha abaixo da de apoio.
 */
export function MetricCard({
  icon,
  label,
  value,
  sub,
  tone,
  className,
  onClick,
  actionLabel,
  children,
  footer,
}: MetricCardProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return
    if (event.key !== 'Enter' && event.key !== ' ') return

    // Sem isso, a barra de espaço rola a página em vez de acionar o cartão.
    event.preventDefault()
    onClick()
  }

  return (
    <Card
      className={cn(
        tone ? TONE_CLASSES[tone] : 'bg-background',
        'py-0',
        onClick && CLICKABLE_CLASSES,
        className,
      )}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={actionLabel}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
    >
      <CardContent className="p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="text-muted-foreground text-xs">{label}</p>
          {icon}
        </div>

        {children ?? <p className="text-2xl font-bold">{value}</p>}

        {sub ? <p className="text-muted-foreground mt-0.5 text-[11px]">{sub}</p> : null}

        {footer ? <div className="mt-1 text-[11px] font-medium">{footer}</div> : null}
      </CardContent>
    </Card>
  )
}
