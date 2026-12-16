// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { BookOpenText } from 'lucide-react'

// Hooks
import { useSummaryView } from '../hooks/use-summary-view'

// Components
import { Button } from '#/shared/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/shared/components/ui/dialog'
import { Skeleton } from '#/shared/components/ui/skeleton'
import { SummaryContent } from './summary-content'

// Types
import type { SummaryDialogProps } from '../types/summary-content.types'

/**
 * O botão "Revisar o assunto no resumo" e a janela que ele abre (regras de
 * Questões, §5.4; regras de Aprendizado, §3.6): o título, a disciplina e o
 * assunto, os artigos e o corpo do resumo, só para ler. O Radix prende o
 * foco, fecha com `Esc` ou clicando fora e devolve o foco ao botão; com a
 * janela aberta, os atalhos da questão não valem (`[role="dialog"]`).
 */
export function SummaryDialog({ summary, label }: SummaryDialogProps) {
  const { t } = useTranslation('summaryContent')
  const [open, setOpen] = useState(false)
  const query = useSummaryView(summary.id, open)
  const view = query.data

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-auto min-h-8 max-w-full py-1.5 text-left whitespace-normal"
        >
          <BookOpenText aria-hidden="true" />
          {label}
        </Button>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="flex max-h-[85dvh] flex-col gap-0 p-0 sm:max-w-2xl"
      >
        <DialogHeader className="border-b px-6 pt-6 pb-4 text-left">
          <DialogTitle>{view?.title ?? summary.title}</DialogTitle>
          <DialogDescription>
            {view
              ? t('dialog.path', { discipline: view.disciplineName, topic: view.topicName })
              : summary.topicName}
            {view?.articles ? ` · ${view.articles}` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          {view ? (
            <SummaryContent summary={view} examplesOpen={false} />
          ) : query.isError ? (
            <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="font-medium">{t('dialog.error')}</p>
              <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
                {t('dialog.retry')}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3" role="status" aria-label={t('dialog.loading')}>
              <Skeleton className="h-16 rounded-lg" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          )}
        </div>

        <DialogFooter className="border-t px-6 py-3">
          <DialogClose asChild>
            <Button variant="outline">{t('dialog.close')}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
