// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'

// Types
import type { QuestionCorrectionProps } from '../types/question-view.types'

/**
 * O corpo da correção (regras de Questões, §5.1; regras de Simulados, §7.2):
 * o artigo que resolve a questão, os trechos da lei e o comentário.
 */
export function QuestionCorrection({ article, excerpts, comment }: QuestionCorrectionProps) {
  const { t } = useTranslation('questionView')

  return (
    <>
      {article && (
        <section className="flex flex-col gap-1">
          <h3 className="text-muted-foreground text-xs font-medium uppercase">
            {t('correction.article')}
          </h3>
          <p className="font-medium">{article}</p>
        </section>
      )}

      {excerpts.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-muted-foreground text-xs font-medium uppercase">
            {t('correction.excerpts')}
          </h3>
          {excerpts.map((excerpt, index) => (
            <blockquote key={index} className="border-primary/40 bg-muted/40 border-l-2 px-3 py-2">
              <RichText text={excerpt} />
            </blockquote>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-1">
        <h3 className="text-muted-foreground text-xs font-medium uppercase">
          {t('correction.comment')}
        </h3>
        <RichText text={comment} className="leading-relaxed" />
      </section>
    </>
  )
}
