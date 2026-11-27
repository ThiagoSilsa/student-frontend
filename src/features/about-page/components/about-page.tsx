import i18n from '#/i18n'
import { Button } from '#/shared/components/ui/button'
import { useTranslation } from 'react-i18next'

export function AboutPage() {
  const { t } = useTranslation('about')

  return (
    <div>
      <h1>{t('title')}</h1>
      <p>{t('description')}</p>
      <Button onClick={() => i18n.changeLanguage('pt')}>PT</Button>

      <Button onClick={() => i18n.changeLanguage('en')}>EN</Button>
    </div>
  )
}
