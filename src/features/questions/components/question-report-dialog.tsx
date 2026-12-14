// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Flag, Loader2 } from 'lucide-react'

// Hooks
import { useReportQuestion } from '../hooks/use-report-question'

// Components
import { FormDialog } from '#/shared/components/form-dialog'
import { Button } from '#/shared/components/ui/button'
import { Label } from '#/shared/components/ui/label'
import { RadioGroup, RadioGroupItem } from '#/shared/components/ui/radio-group'
import { Textarea } from '#/shared/components/ui/textarea'

// Constants
import { QUESTION_REPORT_TYPES } from '../constants/questions.constants'
import { REPORT_TEXT_MAX_LENGTH } from '../schemas/questions.schema'

// Types
import type { QuestionReportType } from '#/shared/types/community.types'
import type { QuestionReportDialogProps } from '../types/questions-components.types'

/**
 * "Reportar problema" (regras de Questões, §9): o tipo e a explicação, que é
 * obrigatória em "outro problema". Com uma denúncia em análise, o botão fica
 * desativado (§9.2). Se o envio falha, o que foi escrito fica (§11).
 */
export function QuestionReportDialog({ question, courseId }: QuestionReportDialogProps) {
  const { t } = useTranslation('questions')
  const fieldId = useId()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<QuestionReportType | null>(null)
  const [text, setText] = useState('')
  const report = useReportQuestion(courseId, () => {
    setOpen(false)
    setType(null)
    setText('')
  })

  const hasOpenReport = question.myReport?.status === 'open'
  const needsText = type === 'other' && text.trim() === ''
  const canSend = type !== null && !needsText && !report.isPending

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        disabled={hasOpenReport}
        onClick={() => setOpen(true)}
      >
        <Flag aria-hidden="true" className="size-4" />
        {t('report.open')}
      </Button>

      <FormDialog
        open={open}
        onOpenChange={(next) => !report.isPending && setOpen(next)}
        title={t('report.title', { code: question.code })}
        description={t('report.description')}
        size="md"
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (!canSend || type === null) return
            report.mutate({ questionId: question.id, payload: { type, text: text.trim() } })
          }}
        >
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{t('report.type')}</legend>
            <RadioGroup
              value={type ?? ''}
              onValueChange={(value) => setType(value as QuestionReportType)}
            >
              {QUESTION_REPORT_TYPES.map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <RadioGroupItem id={`${fieldId}-${item}`} value={item} />
                  <Label htmlFor={`${fieldId}-${item}`} className="font-normal">
                    {t(`report.types.${item}`)}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </fieldset>

          <div className="flex flex-col gap-2">
            <Label htmlFor={`${fieldId}-text`}>
              {t(type === 'other' ? 'report.text-required' : 'report.text')}
            </Label>
            <Textarea
              id={`${fieldId}-text`}
              rows={3}
              maxLength={REPORT_TEXT_MAX_LENGTH}
              value={text}
              placeholder={t('report.text-placeholder')}
              aria-invalid={needsText}
              onChange={(event) => setText(event.target.value)}
            />
            {needsText && (
              <p className="text-muted-foreground text-xs">{t('report.text-missing')}</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={report.isPending}
              onClick={() => setOpen(false)}
            >
              {t('report.cancel')}
            </Button>
            <Button type="submit" disabled={!canSend}>
              {report.isPending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
              {t('report.send')}
            </Button>
          </div>
        </form>
      </FormDialog>
    </>
  )
}
