// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Menu } from 'lucide-react'

// Components
import { Button, Logo, useSidebar } from '#/shared/components'

/** O topo do celular, onde a barra vira gaveta. */
export function BackofficeMobileBar() {
  const { isMobile, toggleSidebar } = useSidebar()
  const { t } = useTranslation('backofficeLayout')

  if (!isMobile) return null

  return (
    <div className="bg-sidebar text-sidebar-foreground border-sidebar-border sticky top-0 z-40 flex h-14 items-center gap-3 border-b px-4">
      <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label={t('toggle-menu')}>
        <Menu className="h-5 w-5" />
      </Button>
      <Logo size="sm" />
    </div>
  )
}
