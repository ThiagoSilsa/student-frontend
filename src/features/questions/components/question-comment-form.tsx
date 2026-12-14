// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Loader2 } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'
import { Label } from '#/shared/components/ui/label'
import { Textarea } from '#/shared/components/ui/textarea'

// Constants
import { COMMENT_MAX_LENGTH } from '../schemas/questions.schema'

/** Props do formulário de comentário. */
type QuestionCommentFormProps = {
  isSending: boolean
  /** Envia o texto; resolve quando o servidor aceitou. */
  onSend: (text: string) => Promise<unknown>
}

/**
 * Escrever um comentário (regras de Questões, §6.2): de 1 a 1.000
 * caracteres, sem contar os espaços das pontas. Se o envio falha, o texto
 * fica (§11).
 */
export function QuestionCommentForm({ isSending, onSend }: QuestionCommentFormProps) {
  const { t } = useTranslation('questions')
  const fieldId = useId()
  const [text, setText] = useState('')
  const trimmed = text.trim()

  const submit = async () => {
    if (!trimmed || isSending) return
    try {
      await onSend(trimmed)
      setText('')
    } catch {
      // O aviso de erro já saiu; o texto fica para tentar de novo (§11).
    }
  }

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <Label htmlFor={fieldId}>{t('comments.field')}</Label>
      <Textarea
        id={fieldId}
        value={text}
        rows={3}
        maxLength={COMMENT_MAX_LENGTH}
        placeholder={t('comments.placeholder')}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground text-xs tabular-nums">
          {t('comments.counter', { count: text.length, max: COMMENT_MAX_LENGTH })}
        </span>
        <Button type="submit" size="sm" disabled={!trimmed || isSending}>
          {isSending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
          {t('comments.send')}
        </Button>
      </div>
    </form>
  )
}
