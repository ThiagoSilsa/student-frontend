import { createFileRoute, Outlet } from '@tanstack/react-router'

// Layout
import MainLayout from '#/widgets/main-layout/components/main-layout'

// Guards
import { AuthGuard } from '#/app/guards/auth-guard'
import { CourseGuard } from '#/app/guards/course-guard'

// Providers
import { StudentCourseProvider } from '#/app/providers/student-course-provider'

export const Route = createFileRoute('/_private')({
  component: RouteComponent,
})

/**
 * A área do aluno: sessão de aluno, os cursos dele carregados (talvez nenhum;
 * regras de cursos e recorte, §5.10), e o layout com o curso ativo à mão.
 */
function RouteComponent() {
  return (
    <AuthGuard>
      <StudentCourseProvider>
        <CourseGuard>
          <MainLayout>
            <Outlet />
          </MainLayout>
        </CourseGuard>
      </StudentCourseProvider>
    </AuthGuard>
  )
}
