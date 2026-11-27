// Translation
import { useTranslation } from 'react-i18next'

// Types
import type { TechDocCardProps } from '../schema/tech-doc.schema'

export function DocsCard({ doc }: TechDocCardProps) {
  // Translation
  const { t } = useTranslation('home')

  return (
    <a
      href={`#${doc.id}`}
      className="bg-card text-card-foreground border-border hover:border-primary/40 group flex h-full w-full flex-col gap-3 rounded-2xl border p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="text-muted-foreground text-xs font-semibold tracking-[0.24em] uppercase">
        {t('tech.label')}
      </div>
      <h3 className="text-foreground group-hover:text-primary text-xl font-semibold tracking-tight transition">
        {doc.title}
      </h3>
      <p className="text-muted-foreground text-sm leading-6">{doc.description}</p>
      <span className="text-primary mt-auto text-xs font-semibold">{t('tech.cta')}</span>
    </a>
  )
}
