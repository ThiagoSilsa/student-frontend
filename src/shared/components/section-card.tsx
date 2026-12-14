import type { ReactNode } from 'react'

// Components
import { ResetDefaultsButton } from '#/shared/components/reset-defaults-button'
import { Card, CardContent, CardHeader, CardTitle } from '#/shared/components/ui/card'

// Lib
import { cn } from '#/shared/lib/utils'

/**
 * O formato do cabeçalho: `default` é o título pequeno de sempre; `group` é o
 * cabeçalho do `SettingsGroup` (ícone em quadrado, título e descrição maiores),
 * dentro do card, para as páginas que já têm um cabeçalho de grupo acima. Por
 * isso o título do `group` é `h3`, um nível abaixo do `h2` do grupo.
 */
export type SectionCardHeaderVariant = 'default' | 'group'

export type SectionCardProps = {
  /** Ícone que identifica a seção. */
  icon?: React.ElementType
  /**
   * Sem `title` o cabeçalho inteiro é omitido — é como o card se comporta
   * dentro de um `SettingsGroup`, cujo cabeçalho de grupo já nomeia a seção.
   */
  title?: ReactNode
  description?: ReactNode
  /** Elemento alinhado à direita do cabeçalho, na altura do título. */
  action?: ReactNode
  /**
   * Deixa a ação descer para baixo do título quando os dois não cabem na mesma
   * linha, e quebrar a própria linha se precisar. Para ações largas, como
   * filtro, busca e exportação juntos: sem isto, em tela estreita, elas saem
   * cortadas pela borda do card. Desligado, o cabeçalho é o de sempre.
   */
  wrapAction?: boolean
  /** Quando presente, acrescenta o botão de voltar ao padrão. */
  onReset?: () => void
  /** Rótulo desse botão. */
  resetLabel?: string
  /** Formato do cabeçalho; o padrão é o de sempre no CRM. */
  headerVariant?: SectionCardHeaderVariant
  children: ReactNode
  className?: string
}

/**
 * Card de seção com cabeçalho próprio — o formato usado pelo conteúdo de aba
 * no CRM.
 *
 * O cabeçalho fica DENTRO do card, e não solto acima dele: a moldura é o que
 * delimita onde uma seção começa e termina numa página com várias.

 */
export function SectionCard({
  icon: Icon,
  title,
  description,
  action,
  wrapAction = false,
  onReset,
  resetLabel = 'Padrão',
  headerVariant = 'default',
  children,
  className = '',
}: SectionCardProps) {
  const resetButton = onReset && <ResetDefaultsButton onClick={onReset} label={resetLabel} />
  const hasActions = !!(action || onReset)

  if (title && headerVariant === 'group') {
    return (
      <Card className={className}>
        <CardHeader className={cn('flex items-start gap-3', hasActions && 'flex-wrap')}>
          {Icon && (
            <span className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
              <Icon className="h-[18px] w-[18px]" />
            </span>
          )}
          <div className={cn('min-w-0 flex-1 space-y-0.5', hasActions && 'min-w-48')}>
            <h3 data-slot="card-title" className="text-base leading-none font-semibold">
              {title}
            </h3>
            {description && <p className="text-muted-foreground text-sm">{description}</p>}
          </div>
          {hasActions && (
            <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
              {action}
              {resetButton}
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      {title && (
        <CardHeader
          className={cn(
            'flex flex-row items-center justify-between gap-3 space-y-0 pb-2',
            wrapAction && 'flex-wrap',
          )}
        >
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              {Icon && <Icon className="text-primary h-4 w-4" />}
              {title}
            </CardTitle>
            {description && <p className="text-muted-foreground text-xs">{description}</p>}
          </div>
          {hasActions && (
            <div
              className={cn(
                'flex items-center gap-2',
                wrapAction ? 'max-w-full min-w-0' : 'shrink-0',
              )}
            >
              {action}
              {resetButton}
            </div>
          )}
        </CardHeader>
      )}
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  )
}
