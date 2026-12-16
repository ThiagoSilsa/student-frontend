// Icons
import {
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  CircleCheckBig,
  FileText,
  Hourglass,
  LockKeyhole,
} from 'lucide-react'

// Types
import type { LucideIcon } from 'lucide-react'
import type { NoticeStatus } from '../lib/contest-timeline.lib'

/** O ícone de cada situação do edital, para não depender só do texto e da cor (regras do Início, §2.4). */
export const NOTICE_STATUS_ICON: Record<NoticeStatus, LucideIcon> = {
  'exam-postponed': CalendarX2,
  'exam-done': CircleCheckBig,
  'exam-today': CalendarCheck,
  'registration-open': CalendarClock,
  'registration-closed': LockKeyhole,
  'notice-published': FileText,
  'pre-notice': Hourglass,
}

/** A cor da situação: as inscrições abertas e a prova de hoje em destaque, a prova adiada em âmbar. */
export const NOTICE_STATUS_CLASS: Record<NoticeStatus, string> = {
  'exam-postponed':
    'border-amber-600/40 bg-amber-50 text-amber-800 dark:border-amber-400/40 dark:bg-amber-950/40 dark:text-amber-300',
  'exam-done': 'border-border bg-muted text-muted-foreground',
  'exam-today': 'border-primary/40 bg-primary/10 text-primary',
  'registration-open': 'border-primary/40 bg-primary/10 text-primary',
  'registration-closed': 'border-border bg-muted text-foreground',
  'notice-published': 'border-border bg-muted text-foreground',
  'pre-notice': 'border-border bg-muted text-foreground',
}
