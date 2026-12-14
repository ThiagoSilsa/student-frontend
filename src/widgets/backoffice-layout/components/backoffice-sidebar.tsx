// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link, useRouterState } from '@tanstack/react-router'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Config
import { BACKOFFICE_HOME_PATH, BACKOFFICE_SIDEBAR_ITEMS } from '../config/backoffice-sidebar.config'

// Lib
import { filterBackofficeItems, isBackofficeItemActive } from '../lib/backoffice-sidebar.lib'

// Components
import { SidebarFooterSection } from '#/widgets/main-layout/components/sidebar-footer'
import { SidebarHeaderSection } from '#/widgets/main-layout/components/sidebar-header'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '#/shared/components'

/**
 * A barra do backoffice, com o cabeçalho e o rodapé da barra da área do aluno:
 * a marca com o rótulo do backoffice, os itens que as permissões da pessoa
 * liberam (regras de acesso e contas, §3.2) e, no rodapé, quem está na
 * sessão, o idioma, o tema, o Sair e a seta de recolher.
 */
export function BackofficeSidebar() {
  const { t } = useTranslation('backofficeLayout')
  const { user, logout } = useAuth()
  const { state, open, toggleSidebar, isMobile } = useSidebar()
  const pathname = useRouterState({ select: (routerState) => routerState.location.pathname })
  const items = useMemo(() => filterBackofficeItems(BACKOFFICE_SIDEBAR_ITEMS, user), [user])

  // No celular a gaveta abre inteira, como na área do aluno.
  const displayOpen = isMobile ? true : open
  const displayState = isMobile ? 'expanded' : state

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeaderSection
        state={displayState}
        product={t('product')}
        homePath={BACKOFFICE_HOME_PATH}
      />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu aria-label={t('navigation')}>
              {items.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton
                    asChild
                    isActive={isBackofficeItemActive(item, pathname)}
                    tooltip={t(`items.${item.key}`)}
                  >
                    <Link to={item.path}>
                      <item.icon />
                      <span>{t(`items.${item.key}`)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooterSection
        open={displayOpen}
        user={user}
        onLogout={logout}
        onToggleSidebar={toggleSidebar}
      />
    </Sidebar>
  )
}
