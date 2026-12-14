import { createFileRoute } from '@tanstack/react-router'

// Guards
import { AuthGuard } from '#/app/guards/auth-guard'

// Providers
import { StudentCourseProvider } from '#/app/providers/student-course-provider'

// Pages
import { OnboardingPage } from '#/features/courses/routes'

/**
 * A escolha de cursos (regras de cursos e recorte, §5.5): fora do layout da
 * área do aluno, porque quem chega aqui pela primeira vez ainda não tem curso
 * para o seletor da barra lateral.
 */
export const Route = createFileRoute('/onboarding')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <AuthGuard>
      <StudentCourseProvider>
        <OnboardingPage />
      </StudentCourseProvider>
    </AuthGuard>
  )
}
