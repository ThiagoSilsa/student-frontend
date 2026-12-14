// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Check, Loader2 } from 'lucide-react'

// Lib
import { cn } from '#/shared/lib/utils'

type AutoSaveStatusProps = {
  /** Se há envio em andamento ou agendado. */
  isSaving: boolean
  /** Classes extras para posicionar o indicador. */
  className?: string
}

/**
 * Indicador de que a tela salva sozinha.
 *
 * Onde havia um botão "Salvar" ficava clara — mesmo que enganosa — a divisão
 * entre o que estava na tela e o que estava no banco. Tirar o botão sem colocar
 * nada no lugar trocaria a mentira por um silêncio: o usuário não teria como
 * saber se o trabalho foi para algum lugar. O indicador é a resposta a essa
 * pergunta, e fica visível mesmo em repouso, para que a promessa de salvamento
 * seja lida antes da primeira alteração, e não depois.
 *
 * @param isSaving Se há envio em andamento ou agendado.
 * @param className Classes extras de posicionamento.
 */
export function AutoSaveStatus({ isSaving, className }: AutoSaveStatusProps) {
  const { t } = useTranslation('common')

  return (
    <p
      className={cn('text-muted-foreground flex items-center gap-1.5 text-xs', className)}
      aria-live="polite"
    >
      {isSaving ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Check className="h-3.5 w-3.5" />
      )}
      {isSaving ? t('saving') : t('autosaved')}
    </p>
  )
}
