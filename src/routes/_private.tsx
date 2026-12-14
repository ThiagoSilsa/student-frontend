import { createFileRoute, Outlet } from '@tanstack/react-router'
import MainLayout from '#/widgets/main-layout/components/main-layout'
import { AuthGuard } from '#/app/guards/auth-guard'

export const Route = createFileRoute('/_private')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <AuthGuard>
      <MainLayout>
        <Outlet />
      </MainLayout>
    </AuthGuard>
  )
}
