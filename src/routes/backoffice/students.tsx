import { createFileRoute } from '@tanstack/react-router'

// Components
import { UnderConstructionPage } from '#/shared/components'

/** Página em construção: a fase que a constrói troca o componente. */
export const Route = createFileRoute('/backoffice/students')({
  component: () => <UnderConstructionPage page="backoffice-students" />,
})
