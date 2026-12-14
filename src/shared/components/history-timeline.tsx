// React
import type { ReactNode } from 'react'

// Libs
import { cn } from '#/shared/lib/utils'

/** Marcador do evento no trilho, conforme o peso da linha. */
type TimelineMarker =
  /** O evento vigente: círculo cheio. */
  | 'current'
  /** Um evento encerrado: círculo vazado. */
  | 'past'
  /** Uma versão substituída: círculo vazado e mais apagado. */
  | 'superseded'

const MARKER_CLASS: Record<TimelineMarker, string> = {
  current: 'bg-primary ring-primary/15 ring-[3px]',
  past: 'border-muted-foreground/60 border-2',
  superseded: 'border-border border-2',
}

/**
 * Grade da linha do tempo: hora (ou data), trilho e conteúdo.
 *
 * A coluna da esquerda encolhe para o que o conteúdo pede, o que encosta o
 * trilho na borda esquerda e devolve largura ao conteúdo, que cabe numa coluna
 * estreita de diálogo ou num menu.
 */
export function HistoryTimeline({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[max-content_13px_minmax(0,1fr)] gap-x-1.5">{children}</div>
}

/** Trilho de uma linha: o marcador e, exceto na última, a linha que desce. */
function TimelineRail({ marker, last }: { marker: TimelineMarker; last: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <span className={cn('mt-1 size-[9px] shrink-0 rounded-full', MARKER_CLASS[marker])} />
      {!last && <span className="bg-border mt-1 w-0.5 grow" />}
    </div>
  )
}

/**
 * Marco de um dia: a data completa, com ano, ocupando a coluna do conteúdo.
 *
 * @param label Data já formatada.
 * @param last Se nenhum evento vem abaixo (só acontece em lista vazia).
 */
export function HistoryTimelineDay({ label, last = false }: { label: string; last?: boolean }) {
  return (
    <>
      <span />
      <div className="flex flex-col items-center">
        <span className="bg-muted-foreground/60 mt-1 size-[7px] shrink-0 rounded-[2px]" />
        {!last && <span className="bg-border mt-[3px] w-0.5 grow" />}
      </div>
      <p className="text-muted-foreground mb-2 text-[11px] font-bold tracking-wider uppercase">
        {label}
      </p>
    </>
  )
}

type HistoryTimelineEntryProps = {
  /** Hora já formatada, na coluna da esquerda. */
  time: string
  marker: TimelineMarker
  /** Último evento da linha do tempo: o trilho para nele. */
  last?: boolean
  children: ReactNode
}

/** Um evento da linha do tempo: hora, marcador e conteúdo. */
export function HistoryTimelineEntry({
  time,
  marker,
  last = false,
  children,
}: HistoryTimelineEntryProps) {
  return (
    <>
      <p
        className={cn(
          'pt-0.5 text-[11px] tabular-nums',
          marker === 'current' ? 'text-foreground font-semibold' : 'text-muted-foreground',
        )}
      >
        {time}
      </p>
      <TimelineRail marker={marker} last={last} />
      <div className={cn('min-w-0', !last && 'pb-3')}>{children}</div>
    </>
  )
}
