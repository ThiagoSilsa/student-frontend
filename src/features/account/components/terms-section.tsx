// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { FileText, Info } from 'lucide-react'

// Components
import { SectionCard } from '#/shared/components/section-card'

/** Uma lista de itens de exemplo. */
function TermsList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="font-semibold">{title}</h4>
      <ol className="text-muted-foreground list-decimal space-y-1.5 pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </div>
  )
}

/**
 * Termos e política (regras de conta e privacidade, §8): textos de protótipo,
 * com o aviso de que não são documentos jurídicos.
 */
export function TermsSection() {
  const { t } = useTranslation('account')
  const terms = t('terms.terms-items', { returnObjects: true }) as string[]
  const privacy = t('terms.privacy-items', { returnObjects: true }) as string[]

  return (
    <SectionCard icon={FileText} title={t('terms.title')}>
      <div className="flex flex-col gap-5">
        <p className="bg-muted/60 text-muted-foreground flex gap-2 rounded-lg p-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{t('terms.notice')}</span>
        </p>
        <TermsList title={t('terms.terms-title')} items={terms} />
        <TermsList title={t('terms.privacy-title')} items={privacy} />
      </div>
    </SectionCard>
  )
}
