// React
import { memo, useCallback } from 'react'

// Router
import { useNavigate } from '@tanstack/react-router'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Components
import {
  SidebarChooseCourse,
  SidebarCourseCollapsed,
  SidebarCourseSelector,
} from './sidebar-course-selector'
import { useSidebar } from '#/shared/components'

/** A tela de escolha de cursos, aberta por "Adicionar curso" (regras de cursos e recorte, §5.5). */
const ONBOARDING_PATH = '/onboarding'

/**
 * O curso ativo no cabeçalho da barra lateral da área do aluno: o seletor
 * com a barra aberta e o selo com a barra recolhida (regras de cursos e
 * recorte, §5.6); sem curso, "Escolher curso" (§5.12). Lê o curso do
 * contexto do app.
 */
function SidebarCourseSectionComponent() {
  const navigate = useNavigate()
  const { me, courses, activeCourseId, activeCourse, isSwitching, switchCourse } =
    useStudentCourse()
  const { state, isMobile, setOpen } = useSidebar()

  const handleAddCourse = useCallback(() => {
    void navigate({ to: ONBOARDING_PATH })
  }, [navigate])

  const handleExpand = useCallback(() => setOpen(true), [setOpen])

  const collapsed = !isMobile && state === 'collapsed'

  // §5.12: sem curso, o convite no lugar do seletor; com o curso ainda sem a
  // lista dos cursos (logo depois de escolher), nada por um instante.
  if (me && activeCourseId === null) {
    return <SidebarChooseCourse collapsed={collapsed} onChoose={handleAddCourse} />
  }
  if (!activeCourse) return null

  if (collapsed) {
    return <SidebarCourseCollapsed shortName={activeCourse.shortName} onExpand={handleExpand} />
  }

  return (
    <SidebarCourseSelector
      courses={courses}
      activeCourseId={activeCourse.id}
      isSwitching={isSwitching}
      onSwitch={switchCourse}
      onAddCourse={handleAddCourse}
    />
  )
}

export const SidebarCourseSection = memo(SidebarCourseSectionComponent)
