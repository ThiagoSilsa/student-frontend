import { createFileRoute } from '@tanstack/react-router'

// Components
import { UnderConstructionPage } from '#/shared/components'

/** Página em construção: a fase que a constrói troca o componente. */
export const Route = createFileRoute('/backoffice/courses')({
  component: () => <UnderConstructionPage page="backoffice-courses" />,
})
