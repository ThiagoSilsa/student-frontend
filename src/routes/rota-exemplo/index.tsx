import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/rota-exemplo/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello World!</div>
}
