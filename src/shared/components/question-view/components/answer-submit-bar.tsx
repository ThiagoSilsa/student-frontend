// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Loader2 } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Types
import type { AnswerSubmitBarProps } from '../types/question-view.types'

/**
 * O "Responder" abaixo das alternativas (regras de Questões, §4.5; regras de
 * Quiz, §5.6): só fica ativo com uma marcada, gira enquanto a resposta vai, e
 * ao lado diz para marcar uma enquanto nada está marcado.
 */
export function AnswerSubmitBar({
  canSubmit,
  isSending,
  needsChoice,
  onSubmit,
}: AnswerSubmitBarProps) {
  const { t } = useTranslation('questionView')
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" disabled={!canSubmit || isSending} onClick={onSubmit}>
        {isSending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
        {t('answer.submit')}
      </Button>
      {needsChoice && <span className="text-muted-foreground text-sm">{t('answer.pick-one')}</span>}
      {/* O giro do botão não fala: o leitor de tela ouve que a resposta vai. */}
      <span className="sr-only" aria-live="polite">
        {isSending ? t('answer.sending') : ''}
      </span>
    </div>
  )
}
