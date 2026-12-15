// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'

// Types
import type { PracticeExampleProps } from '../types/summary-content.types'

/**
 * A história "Na prática", fechada até o clique (regras de Aprendizado,
 * §3.5). Quem a abre ou fecha toda de uma vez troca a `key`.
 */
export function PracticeExample({ text, defaultOpen }: PracticeExampleProps) {
  const { t } = useTranslation('summaryContent')
  return (
    <details
      open={defaultOpen}
      className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-sm"
    >
      <summary className="cursor-pointer font-medium text-amber-700 dark:text-amber-300">
        {t('point.example')}
      </summary>
      <RichText text={text} className="mt-2 leading-relaxed" />
    </details>
  )
}
