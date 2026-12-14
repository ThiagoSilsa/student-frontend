// React
import { memo, useMemo } from 'react'

// Config
import { sidebarItems } from '../config/sidebar-permission-buttons'

// lib
import { filterSidebarItems } from '../lib/filter-sidebar-items'

// Components
import { RenderSidebarItems } from './sidebar-menu-itens'
import { SidebarFooterSection } from './sidebar-footer'
import { SidebarHeaderSection } from './sidebar-header'
import {
  ScrollArea,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  useSidebar,
} from '#/shared/components'

// Providers
import { useAuth } from '#/app/providers/auth-provider'
import SidebarSearch from './sidebar-search'

/**
 * Componente principal da sidebar controle de autenticação, permissao e layout.
 */
function AppSidebarComponent() {
  const { user, logout } = useAuth()

  const { state, open, toggleSidebar, setOpen, isMobile } = useSidebar()

  // Consolidate display state: on mobile the Sheet is always full-width,
  // so we treat it as expanded regardless of the desktop open/state values.
  const displayOpen = isMobile ? true : open
  const displayState = isMobile ? 'expanded' : state
  const displaySetOpen = isMobile ? () => {} : setOpen

  // Memoize permitted items to avoid recalculating on every render
  const permittedItems = useMemo(() => filterSidebarItems(sidebarItems, user), [user])

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeaderSection state={displayState} />
      <SidebarSearch items={permittedItems} open={displayOpen} setOpen={displaySetOpen} />
      <SidebarContent>
        <ScrollArea className="h-full">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <RenderSidebarItems
                  items={permittedItems}
                  open={displayOpen}
                  setOpen={displaySetOpen}
                />
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </ScrollArea>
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

export const AppSidebar = memo(AppSidebarComponent)
