import { createFileRoute, Outlet } from '@tanstack/react-router'

// Guards
import { BackofficeGuard } from '#/app/guards/backoffice-guard'

// Widgets
import { BackofficeLayout } from '#/widgets/backoffice-layout'

/**
 * A área da equipe (regras de acesso e contas, §2.2), com layout próprio:
 * fica fora de `_private`, que monta o layout da área do aluno.
 */
export const Route = createFileRoute('/backoffice')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <BackofficeGuard>
      <BackofficeLayout>
        <Outlet />
      </BackofficeLayout>
    </BackofficeGuard>
  )
}
