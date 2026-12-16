// React
import { memo, useMemo } from 'react'

// Config
import { sidebarItems } from '../config/sidebar-permission-buttons'

// lib
import { filterSidebarItems } from '../lib/filter-sidebar-items'
import { filterSidebarItemsByCourse } from '../lib/filter-sidebar-by-course'

// Components
import { RenderSidebarItems } from './sidebar-menu-itens'
import { SidebarFooterSection } from './sidebar-footer'
import { SidebarHeaderSection } from './sidebar-header'
import { SidebarCourseSection } from './sidebar-course-section'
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
import { useStudentCourse } from '#/app/providers/student-course-provider'
import SidebarSearch from './sidebar-search'

/**
 * Componente principal da sidebar controle de autenticação, permissao e layout.
 */
function AppSidebarComponent() {
  const { user, logout } = useAuth()
  const { activeCourse, me } = useStudentCourse()
  // O nome escolhido em Minha conta vale mais que o da sessão (ADR 0006, decisão 2).
  const shownUser = useMemo(() => (user && me ? { ...user, name: me.name } : user), [user, me])
  const counts = activeCourse?.contentCounts ?? null

  const { state, open, toggleSidebar, setOpen, isMobile } = useSidebar()

  // Consolidate display state: on mobile the Sheet is always full-width,
  // so we treat it as expanded regardless of the desktop open/state values.
  const displayOpen = isMobile ? true : open
  const displayState = isMobile ? 'expanded' : state
  const displaySetOpen = isMobile ? () => {} : setOpen

  // O acesso pelo papel e, depois, o que o curso ativo tem (regras de cursos e recorte, §5.8).
  const permittedItems = useMemo(
    () => filterSidebarItemsByCourse(filterSidebarItems(sidebarItems, user), counts),
    [user, counts],
  )

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeaderSection state={displayState} selector={<SidebarCourseSection />} />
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
        user={shownUser}
        onLogout={logout}
        onToggleSidebar={toggleSidebar}
      />
    </Sidebar>
  )
}

export const AppSidebar = memo(AppSidebarComponent)
