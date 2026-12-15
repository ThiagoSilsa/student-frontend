// React
import type { ComponentProps, ComponentType, ReactNode } from 'react'
import { createContext, useContext, useMemo } from 'react'

// Charts
import { ResponsiveContainer } from 'recharts'

// Utils
import { cn } from '#/shared/lib/utils'

/**
 * Configuração das séries de um gráfico: rótulo e cor de cada `dataKey`.
 *
 * As cores vêm explícitas daqui, e **não** de variáveis `--chart-N` no
 * `globals.css` — o projeto não permite editar aquele arquivo. Use tokens
 * nativos do Tailwind (`var(--color-emerald-500)`) ou um par claro/escuro.
 */
export type ChartConfig = Record<
  string,
  {
    label: string
    /** Cor única, ou um par para acompanhar o tema do usuário. */
    color: string | { light: string; dark: string }
  }
>

const ChartContext = createContext<ChartConfig | null>(null)

/**
 * Lê a configuração do gráfico mais próximo na árvore.
 *
 * @returns Configuração das séries.
 * @throws Error quando usado fora de um `ChartContainer`.
 */
export function useChartConfig(): ChartConfig {
  const context = useContext(ChartContext)

  if (!context) {
    throw new Error('useChartConfig precisa estar dentro de <ChartContainer>')
  }

  return context
}

/**
 * Resolve a cor de uma série para o tema atual.
 *
 * O gráfico é renderizado em SVG, onde `prefers-color-scheme` não alcança os
 * atributos `fill`/`stroke` — por isso a cor é resolvida em JS, a partir da
 * classe `dark` que o next-themes aplica no elemento raiz.
 *
 * @param color Cor única ou par claro/escuro.
 * @param isDark Se o tema escuro está ativo.
 * @returns Cor a aplicar.
 */
export function resolveSeriesColor(color: ChartConfig[string]['color'], isDark: boolean): string {
  if (typeof color === 'string') {
    return color
  }

  return isDark ? color.dark : color.light
}

export type ChartContainerProps = ComponentProps<'div'> & {
  config: ChartConfig
  /** Altura do gráfico em pixels. @default 300 */
  height?: number
  children: ComponentProps<typeof ResponsiveContainer>['children']
}

/**
 * Moldura responsiva de um gráfico.
 *
 * Fornece a configuração das séries por contexto e envolve o gráfico em um
 * `ResponsiveContainer` com altura fixa — sem altura explícita o recharts
 * colapsa para zero dentro de um container flex.
 *
 * @example
 * ```tsx
 * <ChartContainer config={config} height={280}>
 *   <BarChart data={rows}>...</BarChart>
 * </ChartContainer>
 * ```
 */
export function ChartContainer({
  config,
  height = 300,
  className,
  children,
  ...props
}: ChartContainerProps) {
  const value = useMemo(() => config, [config])

  return (
    <ChartContext.Provider value={value}>
      <div
        data-slot="chart"
        className={cn('w-full [&_.recharts-surface]:overflow-visible', className)}
        style={{ height }}
        {...props}
      >
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

export type ChartTooltipItem = {
  dataKey: string
  value: number
  color: string
}

export type ChartTooltipContentProps = {
  /** Título do tooltip — normalmente o rótulo do eixo X. */
  label: ReactNode
  items: ChartTooltipItem[]
  /** Formata cada valor. @default String(value) */
  formatValue?: (value: number) => string
  /** Linha extra abaixo dos itens (ex.: total). */
  footer?: ReactNode
}

/**
 * Caixa de tooltip do gráfico, no visual dos cartões do CRM.
 *
 * Recebe itens já normalizados em vez do payload cru do recharts: o formato do
 * payload muda entre versões da biblioteca, e o consumidor sabe melhor o que
 * exibir.
 *
 * @param props Rótulo, itens, formatador e rodapé.
 * @returns Conteúdo do tooltip.
 */
export function ChartTooltipContent({
  label,
  items,
  formatValue = (value) => String(value),
  footer,
}: ChartTooltipContentProps) {
  return (
    <div className="border-border/50 bg-background grid min-w-36 gap-1.5 rounded-lg border px-3 py-2 text-xs shadow-xl">
      <p className="text-foreground font-medium">{label}</p>
      <div className="grid gap-1">
        {items.map((item) => (
          <div key={item.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-[2px]"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-muted-foreground">{item.dataKey}</span>
            </span>
            <span className="text-foreground font-mono font-medium tabular-nums">
              {formatValue(item.value)}
            </span>
          </div>
        ))}
      </div>
      {footer ? <div className="border-border/50 border-t pt-1.5">{footer}</div> : null}
    </div>
  )
}

export type ChartLegendItem = {
  key: string
  label: string
  color: string
  /**
   * Ícone antes do texto, para a série não depender só da cor (o visto dos
   * acertos, o X dos erros). Recebe a classe de cor de texto em `iconClassName`.
   */
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  /** A classe do ícone: tamanho e cor de texto. */
  iconClassName?: string
}

/**
 * Legenda do gráfico, renderizada fora do SVG para herdar a tipografia da página.
 *
 * @param items Séries a listar.
 * @returns Legenda horizontal.
 */
export function ChartLegend({ items }: { items: ChartLegendItem[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
      {items.map((item) => (
        <span key={item.key} className="flex items-center gap-1.5 text-xs">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-[2px]"
            style={{ backgroundColor: item.color }}
          />
          {item.icon ? (
            <item.icon aria-hidden className={cn('size-3.5 shrink-0', item.iconClassName)} />
          ) : null}
          <span className="text-muted-foreground">{item.label}</span>
        </span>
      ))}
    </div>
  )
}
