// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Hourglass } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { formatReturnTime } from '#/shared/lib/flashcard-return.lib'

// Types
import type { SessionWaitingProps } from '../types/flashcards-components.types'

/**
 * A espera do fim da fila (regras de Flashcards, §5.9): quantos cards ainda
 * voltam e a hora do próximo. A sessão continua sozinha quando ele vence; o
 * aluno pode encerrar antes.
 */
export function SessionWaiting({ count, nextAt, onStop }: SessionWaitingProps) {
  const { t, i18n } = useTranslation('flashcards')

  return (
    <section
      aria-live="polite"
      className="bg-card flex flex-col items-center gap-4 rounded-2xl border px-5 py-10 text-center"
    >
      <Hourglass aria-hidden="true" className="text-primary size-8" />
      <h2 className="text-xl font-semibold">{t('waiting.title')}</h2>
      <p>{t('waiting.next', { count, time: formatReturnTime(nextAt, i18n.language) })}</p>
      <p className="text-muted-foreground text-sm">{t('waiting.hint')}</p>
      <Button variant="outline" onClick={onStop}>
        {t('waiting.stop')}
      </Button>
    </section>
  )
}
