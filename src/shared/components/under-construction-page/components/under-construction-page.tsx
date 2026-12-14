// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Construction } from 'lucide-react'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'

// Types
import type { UnderConstructionPageProps } from '../types/under-construction-page.types'

/**
 * A página de um item do menu que ainda não foi construído. Cada fase do
 * protótipo troca a rota pela página de verdade.
 */
export function UnderConstructionPage({ page }: UnderConstructionPageProps) {
  const { t } = useTranslation('common')
  return (
    <PageLayout>
      <Header title={t(`pages.${page}`)} />
      <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <Construction aria-hidden="true" className="size-10" />
        <p className="text-foreground text-lg font-medium">{t('under-construction.title')}</p>
        <p className="max-w-md text-sm">{t('under-construction.description')}</p>
      </div>
    </PageLayout>
  )
}
